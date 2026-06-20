import express from "express";

import {
  createOrder,
  getAllOrders,
  getOrderById,
  getOrdersByCustomer,
  getOrdersByStore,
  updateOrderStatus,
  cancelOrder,
  returnOrder,
  deleteOrder,
} from "../controllers/orderController.js";

import {
  authenticate,
  authorize,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// ==============================
// CUSTOMER ROUTES
// ==============================

// Create Order
router.post(
  "/create",
  authenticate,
  authorize,
  createOrder
);

// Customer Order History
router.get(
  "/customer/:customerId",
  authenticate,
  authorize,
  getOrdersByCustomer
);

// ==============================
// VENDOR ROUTES
// ==============================

// Vendor Orders
router.get(
  "/store/:storeId",
  authenticate,
  authorize,
  getOrdersByStore
);

// Update Order Status
router.put(
  "/status/:id",
  authenticate,
  authorize,
  updateOrderStatus
);

// ==============================
// COMMON ROUTES
// ==============================

// Get All Orders
router.get(
  "/",
  authenticate,
  authorize,
  getAllOrders
);

// Get Single Order
router.get(
  "/:id",
  authenticate,
  authorize,
  getOrderById
);

// Cancel Order
router.put(
  "/cancel/:id",
  authenticate,
  authorize,
  cancelOrder
);

// Return Order
router.put(
  "/return/:id",
  authenticate,
  authorize,
  returnOrder
);

// Delete Order
router.delete(
  "/:id",
  authenticate,
 authorize,
  deleteOrder
);

export default router;