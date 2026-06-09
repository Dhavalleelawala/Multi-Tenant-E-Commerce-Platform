import express from "express";
import router from "./routers/index.js";
import db from "./configs/database.js";
import envConfig from "./configs/envConfig.js";

const PORT = envConfig.PORT || 8080;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);


app.listen(PORT, (err) => {
    if (err) {
        console.log(err);
        return;
    }
    console.log(`Server is running on port ${PORT}`);
});