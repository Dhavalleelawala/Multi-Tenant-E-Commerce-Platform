import express from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import { createProduct, deleteProduct, filterProducts, getProduct, getVendorProducts, searchProducts, updateProduct } from "../controllers/productController.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post("/create", authenticate, authorize,upload.array("images", 5), createProduct);

router.get("/vendor", authenticate, authorize, getVendorProducts);

router.get("/search", searchProducts);

router.get("/filter", filterProducts);

router.get("/:id", getProduct);

router.put("/:id", authenticate, authorize, updateProduct);

router.delete("/:id", authenticate, authorize, deleteProduct);

export default router;
