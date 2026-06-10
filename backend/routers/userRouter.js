import express from "express";

import { registerUser, verifyEmail ,getAllUsers ,getUserById ,updateUserById,deleteUserById} from "../controllers/userController.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-email", verifyEmail);
router.get("/", getAllUsers);
router.get('/:id',getUserById);
router.put('/updateUser/:id',updateUserById);
router.delete('/deleteUser/:id',deleteUserById);
export default router;