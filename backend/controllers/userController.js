// backend/src/controllers/userController.js

const User = require('../models/User');
const { updateProfileImage, deleteProfileImage } = require('../services/cloudinaryService');
const { createOTP, verifyOTP, resendOTP, canRequestOTP } = require('../services/otpService');
const { sendEmailVerificationOTP, sendPasswordResetOTP } = require('../services/emailService');

// Profile Image Controllers
export const uploadProfileImage = async (req, res) => {
  try {
    const userId = req.user._id;
    const file = req.file;
    
    if (!file) return res.status(400).json({ success: false, message: 'No image file provided' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const oldPublicId = user.profileImage?.publicId;
    const imageData = await updateProfileImage(file, userId, oldPublicId);

    user.profileImage = imageData;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile image uploaded successfully',
      data: { url: imageData.url, thumbnail: imageData.thumbnail }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProfileImageController = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (!user.profileImage?.publicId) return res.status(400).json({ success: false, message: 'No profile image to delete' });

    await deleteProfileImage(user.profileImage.publicId);
    
    user.profileImage = { url: null, publicId: null, thumbnail: null, uploadedAt: null };
    await user.save();

    res.status(200).json({ success: true, message: 'Profile image deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting profile image' });
  }
};

// Email OTP Controllers
export const sendEmailOTP = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select('+otp');
    
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.isEmailVerified) return res.status(400).json({ success: false, message: 'Email already verified' });

    const rateCheck = canRequestOTP(user, 2);
    if (!rateCheck.allowed) return res.status(429).json({ success: false, message: rateCheck.message });

    const otp = await createOTP(user, 'email_verification', 10);
    await sendEmailVerificationOTP(user.email, otp, user.firstName);

    res.status(200).json({ success: true, message: 'OTP sent to your email address', data: { expiresIn: 10, email: user.email } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error sending OTP' });
  }
};

export const verifyEmailOTP = async (req, res) => {
  try {
    const userId = req.user._id;
    const { otp } = req.body;
    
    if (!otp) return res.status(400).json({ success: false, message: 'OTP is required' });

    const user = await User.findById(userId).select('+otp');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const verification = await verifyOTP(user, 'email_verification', otp);
    if (!verification.success) return res.status(400).json({ success: false, message: verification.message });

    const updatedUser = await User.findById(userId);
    res.status(200).json({ success: true, message: 'Email verified successfully', data: { isEmailVerified: updatedUser.isEmailVerified } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error verifying OTP' });
  }
};

// Resend OTP
export const resendOTPController = async (req, res) => {
  try {
    const userId = req.user._id;
    const { type } = req.body;
    
    if (!type || !['email', 'phone'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Valid type (email or phone) is required' });
    }

    const user = await User.findById(userId).select('+otp');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const rateCheck = canRequestOTP(user, 1);
    if (!rateCheck.allowed) return res.status(429).json({ success: false, message: rateCheck.message });

    const otpType = type === 'email' ? 'email_verification' : 'phone_verification';
    const newOTP = await resendOTP(user, otpType);

    if (type === 'email') {
      await sendEmailVerificationOTP(user.email, newOTP, user.firstName);
    }

    res.status(200).json({ success: true, message: `New OTP sent to your ${type}`, data: { expiresIn: 10 } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error resending OTP' });
  }
};

