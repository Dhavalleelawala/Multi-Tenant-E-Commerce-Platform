import express from "express";
import  {registerUser , verifyEmail , loggedIn, refreshToken, logout} from "../controllers/authController.js";
const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-email", verifyEmail);
router.post('/login',loggedIn);
router.post("/refresh",refreshToken);
router.post("/logout",logout);
export default router;