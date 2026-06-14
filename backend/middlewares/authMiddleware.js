import jwt from "jsonwebtoken";
import envConfig from "../configs/envConfig.js";


export const authenticate = (req, res, next) => {
    try {
        const bearerToken = req.headers.authorization;

        if (!bearerToken || !bearerToken.startsWith('Bearer')) {
            return res.status(401).json({
                success: false,
                message: "Bearer token is missing"
            });
        }
        const token = bearerToken.split('Bearer ')[1];
        const decodedToken = jwt.verify(token, envConfig.JWT_TOKEN_SECRET);

        // console.log("Decoded User:", decodedToken);

        req.user = decodedToken;
        next();
    } catch (err) {
        return res.status(401).json({
            message: err.message
        });
    }
}


export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied"
            });
        }
        next();
    }
}