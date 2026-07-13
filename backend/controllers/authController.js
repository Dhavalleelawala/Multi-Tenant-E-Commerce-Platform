import User from "../models/userModel.js";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import envConfig from "../configs/envConfig.js";
import jwt from "jsonwebtoken";
import { generateAccessToken, generateRefreshToken, generateResetToken, hashResetToken } from "../utils/generateToken.js";
import { sendEmail, sendOTP } from "../services/emailService.js";
// create  User
export const registerUser = async (req, res) => {
    try {
        const otp = crypto.randomInt(100000, 1000000).toString();
        const user = await User.create({
            email: req.body.email,
            password: req.body.password,
            role: req.body.role || "customer",
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            phoneNumber: req.body.phoneNumber,

            otp: {
                code: otp,
                type: "email_verification",
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            }
        });

        await sendOTP(user.email, otp);

        res.status(201).json({
            message: "User created successfully. Please verify the OTP sent to your email.",
            userId: user._id,
            email: user.email
        });
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// Verify Email
export const verifyEmail = async (req, res) => {
    try {

        const { email, otp } = req.body;

        if (typeof email !== "string") {
            return res.status(400).json({
                message: "Invalid email"
            });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() })
            .select("+otp.code +otp.expiresAt");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.otp.code !== otp) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        if (user.otp.expiresAt < new Date()) {
            return res.status(400).json({
                message: "OTP expired"
            });
        }

        user.isEmailVerified = true;
        await user.clearOTP();

        res.status(200).json({
            message: "Email verified successfully. You can now login."
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};

//login 
export const loggedIn = async (req, res) => {

    try {
        const { email, password } = req.body;

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid Password" });
        }

        if (!user.isEmailVerified) {
            return res.status(403).json({
                message: "Please verify your email with the OTP before logging in.",
                email: user.email,
                requiresVerification: true
            });
        }

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        user.refreshToken = refreshToken;
        user.lastLogin = new Date();
        await user.save();

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: false,  //true in production (HTTPS)
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(200).json({
            message: "Login successful",
            accessToken,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName,
            }
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};

//refreshToken API

export const refreshToken = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;

        if (!token) {
            return res.status(401).json({ message: "No refresh token" });
        }

        // verify refresh token
        const decoded = jwt.verify(token, envConfig.JWT_REFRESH_SECRET);

        const user = await User.findById(decoded.id).select("+refreshToken");

        if (!user || user.refreshToken !== token) {
            return res.status(403).json({ message: "Invalid refresh token" });
        }

        const newAccessToken = generateAccessToken(user);

        return res.status(200).json({
            accessToken: newAccessToken,
        });

    } catch (err) {
        return res.status(403).json({ message: "Token expired or invalid" });
    }
};

//logout API
export const logout = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;

        if (token) {
            // const decoded = jwt.verify(token, envConfig.JWT_REFRESH_SECRET);

            await User.findOneAndUpdate(
                { refreshToken: token },
                { refreshToken: null }
            );
        }

        res.clearCookie("refreshToken");

        return res.status(200).json({ message: "Logged out successfully" });

    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};


//Forgot Password
export const forgotPassword = async (req, res) => {
    try {
        const normalizedEmail = String(req.body.email)
            .trim()
            .toLowerCase();

        if (!normalizedEmail) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }
        console.log("Line 202:", user);

        const resetToken = generateResetToken();

        const hashToken = hashResetToken(resetToken);
        user.passwordResetToken = hashToken;
        user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

        await user.save();
        console.log("CLIENT_URL:", envConfig.CLIENT_URL);
        const resetUrl = `${envConfig.CLIENT_URL}/resetPassword/${resetToken}`;

        await sendEmail({
            to: user.email,
            subject: "Reset Password",
            html: `<h2>Password Reset</h2>
                    <p>Click below link:</p>
                    <a href="${resetUrl}">
                    Reset Password
                    </a>`
        });

        return res.status(200).json({
            message: "Password Reset Url Sent"
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

//Change Password
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user.id).select("+password");


        if (!user) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        user.password = newPassword;
        //Logout from all devices
        user.refreshToken = null;
        await user.save();
        res.clearCookie("refreshToken");

        return res.status(200).json({
            message: "Password Changed Successfully"
        });

    } catch (err) {
        console.log("Line 271:", err);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

//Reset Password
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long"
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() }
        }).select("+password");

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired reset token"
            });
        }

        user.password = password;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        user.refreshToken = null;

        await user.save();

        return res.status(200).json({
            message: "Password reset successful"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};