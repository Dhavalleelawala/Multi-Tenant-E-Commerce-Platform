import { Router } from "express";
import userRouter from "./userRouter.js";
import storeRouter from "./storeRouter.js";
import productRouter from "./productRouter.js";
import orderRouter from "./orderRouter.js";
import authRouter from "./authRouter.js";
import dashboardRouter from "./dashboardRouter.js";
const router = Router();

router.use("/user", userRouter);
router.use("/auth",authRouter);
router.use("/store", storeRouter);
router.use("/product", productRouter);
router.use("/order", orderRouter);
router.use("/dashboard", dashboardRouter);


export default router;