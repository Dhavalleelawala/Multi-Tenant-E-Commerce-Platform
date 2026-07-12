import express from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import {
  createProduct,
  deleteProduct,
  filterProducts,
  getAllProducts,
  getProduct,
  getVendorProducts,
  searchProducts,
  updateProduct,
} from "../controllers/productController.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post(
  "/create",
  authenticate,
  authorize("vendor", "superAdmin"),
  upload.array("images", 5),
  createProduct
);

router.get("/vendor", authenticate, authorize("vendor", "superAdmin"), getVendorProducts);

router.get("/", getAllProducts);
router.get("/search", searchProducts);
router.get("/filter", filterProducts);
router.get("/:id", getProduct);

router.put("/:id", authenticate, authorize("vendor", "superAdmin"), updateProduct);
router.delete("/:id", authenticate, authorize("vendor", "superAdmin"), deleteProduct);

export default router;
