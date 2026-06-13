import dotenv from "dotenv";
dotenv.config();

const envConfig = {
    MONGODB_URL: process.env.MONGODB_URL,
    PORT: process.env.PORT,
    JWT_TOKEN_SECRET : process.env.JWT_TOKEN_SECRET,
    JWT_REFRESH_SECRET : process.env.JWT_REFRESH_SECRET,
}

export default envConfig;