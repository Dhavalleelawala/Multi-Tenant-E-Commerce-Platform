import User from "../models/userModel.js";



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
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


//get user by id 
export const getUserById = async (req, res) => {
    try {
        const userId = req.params.id;
        if(
            req.user.role !== "superAdmin" && req.user.id !== userId){
                return res.status(403).json({
                    message:"Access denied",
                });
            }
        const user = await User.findById(userId).select("-password");
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        return res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};

//updtae user by id
export const updateUserById = async (req, res) => {
    try {
        const userId = req.params.id;
        const updateData = req.body;
        if(req.user.role !== "superAdmin" && req.user.id !== userId){
            return res.status(403).json({
                message: "Access Denied",
            });
        }

        delete req.body.role;
        delete req.body.refreshToken;

        const user = await User.findByIdAndUpdate(userId, updateData, { returnDocument: "after" }).select("-password");
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }
        return res.status(200).json({
            success: true,
            data: user
        })
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};

// delete user by id
export const deleteUserById = async (req, res) => {
    try {
        if(req.user.role !== "superAdmin"){
            return res.status(403).json({
                message :"Only admin can delete users"
            });
        }
        const userId = req.params.id;
        const user = await User.findByIdAndDelete(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }
        return res.status(200).json({
            success: true,
            message: "User deleted successfully"
        })
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


