import crypto from 'crypto';


const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * digits.length)];
  }
  return otp;
};

const generateSecureOTP = (length = 8) => {
  return crypto.randomBytes(length)
    .toString('base64')
    .replace(/[^a-zA-Z0-9]/g, '')
    .substring(0, length)
    .toUpperCase();
};

const createOTP = async (user, type, expiryMinutes = 10) => {
  const code = type === 'password_reset' ? generateSecureOTP(8) : generateOTP(6);
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);
  
  user.otp = { code, type, expiresAt, attempts: 0, createdAt: new Date() };
  await user.save({ validateBeforeSave: false });
  return code;
};

const verifyOTP = async (user, type, inputCode) => {
  if (!user.otp?.code) {
    return { success: false, message: 'No OTP found. Please request a new one.' };
  }

  if (user.otp.type !== type) {
    return { success: false, message: 'Invalid OTP type. Please request a new one.' };
  }

  if (user.otp.attempts >= 5) {
    await user.clearOTP();
    return { success: false, message: 'Maximum OTP attempts exceeded. Please request a new OTP.' };
  }

  if (user.isOTPExpired()) {
    await user.clearOTP();
    return { success: false, message: 'OTP has expired. Please request a new one.' };
  }

  await user.incrementOTPAttempts();

  if (user.otp.code !== inputCode) {
    const remainingAttempts = 5 - user.otp.attempts;
    return { success: false, message: `Invalid OTP. ${remainingAttempts} attempts remaining.` };
  }

  const updates = {};
  if (type === 'email_verification') updates.isEmailVerified = true;
  if (type === 'phone_verification') updates.isPhoneVerified = true;
  
  await user.clearOTP();
  if (Object.keys(updates).length) Object.assign(user, updates);
  await user.save();
  
  return { success: true, message: 'OTP verified successfully!' };
};

const resendOTP = async (user, type) => {
  await user.clearOTP();
  return await createOTP(user, type);
};

const canRequestOTP = (user, minIntervalMinutes = 2) => {
  if (!user.otp?.createdAt) return { allowed: true };
  
  const timeSinceLastRequest = (Date.now() - user.otp.createdAt) / (1000 * 60);
  if (timeSinceLastRequest < minIntervalMinutes) {
    const waitTime = Math.ceil(minIntervalMinutes - timeSinceLastRequest);
    return { allowed: false, message: `Please wait ${waitTime} minute(s) before requesting another OTP.` };
  }
  return { allowed: true };
};

module.exports = { generateOTP, generateSecureOTP, createOTP, verifyOTP, resendOTP, canRequestOTP };