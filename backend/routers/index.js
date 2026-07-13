import { Router } from "express";
import userRouter from "./userRouter.js";
import storeRouter from "./storeRouter.js";
import productRouter from "./productRouter.js";
import orderRouter from "./orderRouter.js";
import authRouter from "./authRouter.js";
import adminAuthRouter from "./adminAuthRouter.js";
import vendorAuthRouter from "./vendorAuthRouter.js";
import dashboardRouter from "./dashboardRouter.js";
import categoryRouter from "./categoryRouter.js";
const router = Router();

router.use("/user", userRouter);
router.use("/auth",authRouter);
router.use("/admin/auth", adminAuthRouter);
router.use("/vendor/auth", vendorAuthRouter);
router.use("/store", storeRouter);
router.use("/product", productRouter);
router.use("/order", orderRouter);
router.use("/dashboard", dashboardRouter);
router.use("/category", categoryRouter);


export default router;