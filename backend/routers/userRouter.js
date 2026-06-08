import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import userController from "../middlewares/uploadMiddleware.js";

const router = Router();

router.post('/upload-profile-image', protect, uploadProfileImage, userController.uploadProfileImageController);
router.delete('/delete-profile-image', protect, userController.deleteProfileImageController);
router.post('/send-email-otp', protect, userController.sendEmailOTP);
router.post('/verify-email-otp', protect, userController.verifyEmailOTP);
router.post('/resend-otp', protect, userController.resendOTPController);

export default router;