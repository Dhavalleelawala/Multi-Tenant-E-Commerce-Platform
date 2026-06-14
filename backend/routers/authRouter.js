import express from "express";
import  {registerUser , verifyEmail , loggedIn, refreshToken, logout} from "../controllers/authController.js";
import { loginValidation } from "../middlewares/loginMiddleware.js";
const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-email", verifyEmail);
router.post('/login',loginValidation,  loggedIn);
router.post("/refresh",refreshToken);
router.post("/logout",logout);
export default router;