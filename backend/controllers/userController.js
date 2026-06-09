import User from "../models/userModel.js";
import crypto from "node:crypto";
// Register User
export const registerUser = async (req, res) => {
    try {
        
        const otp = crypto.randomInt(100000, 1000000).toString();

        const user = await User.create({
            email: req.body.email,
            passwordHash: req.body.password,
            role: "customer",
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