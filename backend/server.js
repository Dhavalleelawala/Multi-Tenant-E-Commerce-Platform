import express from "express";
import router from "./routers/index.js";
import db from "./configs/database.js";
import envConfig from "./configs/envConfig.js";
import cors from "cors";
import cookieParser from "cookie-parser";
const PORT = envConfig.PORT || 8080;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors(
    {
        origin: "http://localhost:5173",
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
        exposedHeaders: ["Content-Type", "Authorization"],
        preflightContinue: false,
        optionsSuccessStatus: 200,
        maxAge: 86400,
        credentials: true,
    }
));
app.use(cookieParser());
app.use("/api", router);


app.listen(PORT, (err) => {
    if (err) {
        console.log(err);
        return;
    }
    console.log(`Server is running on port ${PORT}`);
});