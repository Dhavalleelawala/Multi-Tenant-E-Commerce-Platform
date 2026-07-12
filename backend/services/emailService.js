import {transporter} from "../configs/mail.js";

export const sendOTP = async (email, otp) => {
  await transporter.sendMail({
    from: `"MultiCommerce" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "MultiCommerce — Verify your email",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <h2 style="margin-bottom: 8px;">Verify your email</h2>
        <p style="color: #475569;">Welcome to MultiCommerce. Use this one-time password to verify your account:</p>
        <p style="font-size: 32px; font-weight: 700; letter-spacing: 6px; margin: 24px 0;">${otp}</p>
        <p style="color: #64748b;">This code expires in 10 minutes. If you did not create an account, you can ignore this email.</p>
      </div>
    `,
  });
};

export const sendEmail = async ({
  to,
  subject,
  html
}) => {
  await transporter.sendMail({
    from: `"MultiCommerce" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  });
};
