import mongoose from "mongoose";
import envConfig from "./envConfig.js";

export const db = async () => {
    try {
        await mongoose.connect(envConfig.MONGODB_URL);
        console.log("Connected to MongoDB");
    } catch (error) {
        console.log(error);
        return;
    }
}

export default db();