import jwt from "jsonwebtoken";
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