import User from "../models/userModel.js";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import envConfig from "../configs/envConfig.js";
import jwt from "jsonwebtoken";
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";
// create  User
export const registerUser = async (req, res) => {
    try {
        const otp = crypto.randomInt(100000, 1000000).toString();
        const user = await User.create({
            email: req.body.email,
            password: req.body.password,
            role: req.body.role,
            firstName: req.body.firstName,
            lastName: req.body.lastName,

            otp: {
                code: otp,
                type: "email_verification",
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            }
        });
        console.log("User created successfully:", user);
        console.log("OTP:", otp);
        res.status(201).json({
            message: "User Created Successfully",
            userId: user._id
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

        await user.save();

        res.status(200).json({
            message: "Email Verified Successfully"
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};

//login 
export const loggedIn = async (req, res) => {
    console.log("Body", req.body);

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
        // console.log("Line 185:", isPasswordValid);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid Password" });
        }
        const accessToken = generateAccessToken(user);
        console.log("Line104 Access:", accessToken);
        const refreshToken = generateRefreshToken(user);
        console.log("Line106 refresh:", refreshToken);

        console.log(
            "Decoded Access Token:",
            jwt.verify(accessToken, envConfig.JWT_TOKEN_SECRET)
        );

        console.log(
            "Decoded Refresh Token:",
            jwt.verify(refreshToken, envConfig.JWT_REFRESH_SECRET)
        );

        user.refreshToken = refreshToken;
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
        console.log("newAccessToken:", newAccessToken);
        console.log("Cookies:", req.cookies);
        console.log("Refresh Token:", token);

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
            const decoded = jwt.verify(token, envConfig.JWT_REFRESH_SECRET);

            await User.findByIdAndUpdate(
                { refreshToken: token },
                { refreshToken: null, }
            );
        }

        res.clearCookie("refreshToken");

        return res.status(200).json({ message: "Logged out successfully" });

    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

