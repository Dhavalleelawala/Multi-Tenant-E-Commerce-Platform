import User from "../models/userModel.js";
import crypto from "node:crypto";
// create  User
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


// get all users
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({})
            .select("-passwordHash")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


//get user by id 
export const getUserById = async (req, res) => {
    try {
        const userId = req.params.id;

        const user = await User.findById(userId).select("-passwordHash");
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        return res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

//updtae user by id
export const updateUserById = async (req,res)=>{
    try{
        const userId = req.params.id;
        const updateData = req.body;

        const user = await User.findByIdAndUpdate(userId,updateData,{returnDocument: "after"}).select("-passwordHash");
        if(!user){
            return res.status(404).json({
                message: "User not found"
            })
        }
        return res.status(200).json({
            success:true,
            data:user
        })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Internal server error"
        })
    }
};

// delete user by id
export const deleteUserById = async (req,res)=>{
    try{
        const userId = req.params.id;
        const user = await User.findByIdAndDelete(userId);
        if(!user){
            return res.status(404).json({
                message:"User not found"
            })
        }
        return res.status(200).json({
            success:true,
            message:"User deleted successfully"
        })
    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Internal server error"
        })
    }
};

