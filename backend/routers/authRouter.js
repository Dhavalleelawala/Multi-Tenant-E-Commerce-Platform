import express from "express";
import  {registerUser , verifyEmail , loggedIn, refreshToken, logout, forgotPassword, changePassword, resetPassword} from "../controllers/authController.js";
import { verifyAccessToken } from "../middlewares/authMiddleware.js";
import { loginValidation } from "../middlewares/loginMiddleware.js";
const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-email", verifyEmail);
router.post('/login',loginValidation,  loggedIn);
router.post("/refresh",refreshToken);
router.post("/logout",logout);
router.post("/forgotPassword",forgotPassword);
router.patch("/changePassword",verifyAccessToken,changePassword);
export default router;