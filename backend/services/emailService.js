

import nodemailer from 'nodemailer';

let transporter = null;

const initializeEmail = () => {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
  });
};

const sendEmailVerificationOTP = async (email, otp, firstName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #4F46E5; color: white; padding: 20px; text-align: center;">
        <h1>Verify Your Email</h1>
      </div>
      <div style="padding: 30px; background: #f9fafb;">
        <p>Hello ${firstName},</p>
        <p>Please use the following OTP to verify your email address:</p>
        <div style="font-size: 32px; font-weight: bold; color: #4F46E5; text-align: center; padding: 20px; letter-spacing: 5px; background: white; border-radius: 10px; margin: 20px 0;">
          ${otp}
        </div>
        <p>This OTP is valid for <strong>10 minutes</strong>.</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"E-Commerce Platform" <${process.env.SMTP_FROM_EMAIL}>`,
    to: email,
    subject: 'Verify Your Email Address - OTP Code',
    html,
    text: `Your OTP code is: ${otp}\nValid for 10 minutes.`
  });
};

const sendPasswordResetOTP = async (email, otp, firstName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #EF4444; color: white; padding: 20px; text-align: center;">
        <h1>Reset Your Password</h1>
      </div>
      <div style="padding: 30px; background: #f9fafb;">
        <p>Hello ${firstName},</p>
        <p>Use the following OTP to reset your password:</p>
        <div style="font-size: 32px; font-weight: bold; color: #EF4444; text-align: center; padding: 20px; letter-spacing: 5px; background: white; border-radius: 10px; margin: 20px 0;">
          ${otp}
        </div>
        <p>This OTP is valid for <strong>10 minutes</strong>.</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"E-Commerce Platform" <${process.env.SMTP_FROM_EMAIL}>`,
    to: email,
    subject: 'Reset Your Password - OTP Code',
    html,
    text: `Your password reset OTP is: ${otp}\nValid for 10 minutes.`
  });
};

initializeEmail();

export { sendEmailVerificationOTP, sendPasswordResetOTP };