import express from "express";
import router from "./routers/index.js";
import db from "./configs/database.js";

const PORT = 3000;
const app = express();

app.use("/api", router);

app.listen(PORT, (err) => {
    if (err) {
        console.log(err);
        return;
    }
    console.log(`Server is running on port ${PORT}`);
});