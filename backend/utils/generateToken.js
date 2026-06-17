import jwt from "jsonwebtoken";
import crypto from "crypto";
import envConfig from "../configs/envConfig.js";
// Access Token
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    envConfig.JWT_TOKEN_SECRET,
    { expiresIn: "15m" }
  );
};

// Refresh Token
export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
    },
    envConfig.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};
// password reset token
export const generateResetToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

export const hashResetToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};