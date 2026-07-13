import { transporter } from "../configs/mail.js";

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

export const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({
    from: `"MultiCommerce" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};

export const sendOrderConfirmation = async ({
  to,
  orderNumber,
  totalAmount,
  paymentMethod,
  paymentStatus,
  orderStatus,
}) => {
  if (!to) return;

  await sendEmail({
    to,
    subject: `MultiCommerce — Order ${orderNumber} confirmed`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <h2 style="margin-bottom: 8px;">Thanks for your order</h2>
        <p style="color: #475569;">Your MultiCommerce order has been placed successfully.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr><td style="padding: 8px 0; color: #64748b;">Order</td><td style="padding: 8px 0; font-weight: 600;">${orderNumber}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Amount</td><td style="padding: 8px 0; font-weight: 600;">₹${totalAmount}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Payment</td><td style="padding: 8px 0;">${paymentMethod} · ${paymentStatus}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Status</td><td style="padding: 8px 0;">${orderStatus}</td></tr>
        </table>
        <p style="color: #64748b;">Track your order anytime from My Orders in your customer account.</p>
      </div>
    `,
  });
};

export const sendPaymentReceipt = async ({
  to,
  orderNumber,
  totalAmount,
  paymentId,
}) => {
  if (!to) return;

  await sendEmail({
    to,
    subject: `MultiCommerce — Payment received for ${orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <h2 style="margin-bottom: 8px;">Payment successful</h2>
        <p style="color: #475569;">We received your payment for order <strong>${orderNumber}</strong>.</p>
        <p><strong>Amount:</strong> ₹${totalAmount}</p>
        <p><strong>Payment ID:</strong> ${paymentId || "N/A"}</p>
        <p style="color: #64748b;">Your order is now confirmed and will be processed by the vendor.</p>
      </div>
    `,
  });
};
