import { Router } from "express";
import userRouter from "./userRouter.js";
import storeRouter from "./storeRouter.js";
import productRouter from "./productRouter.js";
import orderRouter from "./orderRouter.js";

const router = Router();

router.use("/user", userRouter);
router.use("/store", storeRouter);
router.use("/product", productRouter);
router.use("/order", orderRouter);


export default router;