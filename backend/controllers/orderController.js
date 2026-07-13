import { randomInt } from "node:crypto";
import { Order, OrderItem } from "../models/orderModel.js";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";
import Store from "../models/storeModel.js";
import {
  createRazorpayOrder,
  getRazorpayKeyId,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "../services/razorpayService.js";
import { sendOrderConfirmation, sendPaymentReceipt } from "../services/emailService.js";


// ===============================================
// HELPER FUNCTIONS
// ===============================================

// Validate Customer
const validateCustomer = async (customerId) => {
  const customer = await User.findById(customerId);

  if (!customer) {
    throw new Error("Customer not found.");
  }

  if (customer.role?.toLowerCase() !== "customer") {
    throw new Error("Only customers can place orders.");
  }

  return customer;
};

// Validate Store
const validateStore = async (storeId) => {
  const store = await Store.findById(storeId);

  if (!store) {
    throw new Error("Store not found.");
  }

  return store;
};

// Validate Products & Calculate Subtotal
const processOrderItems = async (items, storeId) => {
  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);

    if (!product) {
      throw new Error(`Product not found (${item.productId})`);
    }

    if (product.status !== "active") {
      throw new Error(`${product.name} is inactive.`);
    }

    if (product.store.toString() !== storeId.toString()) {
      throw new Error(`${product.name} does not belong to this store.`);
    }

    if (product.stock < item.quantity) {
      throw new Error(
        `${product.name} has only ${product.stock} item(s) left.`
      );
    }

    subtotal += product.price * item.quantity;

    orderItems.push({
      product,
      quantity: item.quantity,
      price: product.price,
    });
  }

  return {
    subtotal,
    orderItems,
  };
};

// Save Order Items & Reduce Stock
const saveOrderItems = async (orderId, orderItems) => {
  for (const item of orderItems) {
    await OrderItem.create({
      orderId,
      productId: item.product._id,
      quantity: item.quantity,
      price: item.price,
    });

    item.product.stock -= item.quantity;
    await item.product.save();
  }
};

// Restore Product Stock
const restoreStock = async (orderId) => {
  const orderItems = await OrderItem.find({ orderId });

  for (const item of orderItems) {
    const product = await Product.findById(item.productId);

    if (product) {
      product.stock += item.quantity;
      await product.save();
    }
  }
};
// ===============================================
// CREATE ORDER
// ===============================================

export const createOrder = async (req, res) => {
  try {
    const {
      customerId,
      storeId,
      items,
      shippingFee = 0,
      tax = 0,
      paymentMethod = "COD",
    } = req.body;

    const allowedMethods = ["COD", "UPI", "Card", "NetBanking", "Wallet"];
    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    // Validate Required Fields
    if (!customerId || !storeId) {
      return res.status(400).json({
        success: false,
        message: "Customer and Store are required.",
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one product.",
      });
    }

    try {
      await validateCustomer(customerId);
      await validateStore(storeId);
    } catch (validationError) {
      const statusCode =
        validationError.message === "Customer not found." ||
        validationError.message === "Store not found."
          ? 404
          : 400;

      return res.status(statusCode).json({
        success: false,
        message: validationError.message,
      });
    }

    let subtotal;
    let orderItems;

    try {
      const result = await processOrderItems(items, storeId);
      subtotal = result.subtotal;
      orderItems = result.orderItems;
    } catch (validationError) {
      const statusCode =
        validationError.message.includes("not found")
          ? 404
          : 400;

      return res.status(statusCode).json({
        success: false,
        message: validationError.message,
      });
    }

    const totalAmount =
      subtotal +
      Number(tax) +
      Number(shippingFee);

    // Secure Order Number
    const orderNumber = `ORD-${Date.now()}-${randomInt(1000, 10000)}`;

    // COD → Pending payment. Online → Razorpay checkout (Pending until verified).
    const isOnline = paymentMethod !== "COD";

    if (isOnline && !isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          "Online payments require Razorpay. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, or choose Cash on Delivery.",
      });
    }

    const order = await Order.create({
      orderNumber,
      customerId,
      storeId,
      subtotal,
      tax,
      shippingFee,
      totalAmount,
      paymentMethod,
      paymentStatus: "Pending",
      paymentId: null,
      paidAt: null,
      paymentNote: isOnline ? "Awaiting Razorpay payment" : "Pay on delivery",
      orderStatus: "Pending",
    });

    let razorpay = null;
    if (isOnline) {
      try {
        razorpay = await createRazorpayOrder({
          amount: totalAmount,
          receipt: order.orderNumber,
          notes: {
            orderId: String(order._id),
            orderNumber: order.orderNumber,
          },
        });
        order.razorpayOrderId = razorpay.id;
        await order.save();
      } catch (rzpErr) {
        await Order.findByIdAndDelete(order._id);
        return res.status(502).json({
          success: false,
          message: rzpErr.message || "Failed to create Razorpay order.",
        });
      }
    }

    await saveOrderItems(order._id, orderItems);

    try {
      const customer = await User.findById(customerId).select("email firstName");
      await sendOrderConfirmation({
        to: customer?.email,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
      });
    } catch (mailErr) {
      console.error("Order confirmation email failed:", mailErr.message);
    }

    return res.status(201).json({
      success: true,
      message: isOnline
        ? "Order created. Complete payment with Razorpay."
        : "Order placed. Pay on delivery.",
      data: order,
      razorpay: razorpay
        ? {
            key: razorpay.keyId,
            orderId: razorpay.id,
            amount: razorpay.amount,
            currency: razorpay.currency,
          }
        : null,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });

  }
};

// ===============================================
// GET ALL ORDERS
// ===============================================

export const getAllOrders = async (req, res) => {
  try {

    const orders = await Order.find()
      .populate("customerId", "firstName lastName email role")
      .populate("storeId", "storeName email vendorId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalOrders: orders.length,
      data: orders,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });

  }
};

// ===============================================
// GET ORDER BY ID
// ===============================================

export const getOrderById = async (req, res) => {

  try {

    const order = await Order.findById(req.params.id)
      .populate("customerId", "name email")
      .populate("storeId", "name");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const orderItems = await OrderItem.find({
      orderId: order._id,
    }).populate(
      "productId",
      "name price images stock"
    );

    return res.status(200).json({
      success: true,
      order,
      items: orderItems,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });

  }
};

// ===============================================
// GET ORDERS BY CUSTOMER
// ===============================================

export const getOrdersByCustomer = async (req, res) => {

  try {

    const customer = await User.findById(
      req.params.customerId
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const orders = await Order.find({
      customerId: req.params.customerId,
    })
      .populate("storeId", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalOrders: orders.length,
      data: orders,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });

  }
};

// ===============================================
// GET ORDERS BY STORE
// ===============================================

export const getOrdersByStore = async (req, res) => {

  try {

    const store = await Store.findById(
      req.params.storeId
    );

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found.",
      });
    }

    const orders = await Order.find({
      storeId: req.params.storeId,
    })
      .populate("customerId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalOrders: orders.length,
      data: orders,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });

  }
};

// ===============================================
// UPDATE ORDER STATUS
// ===============================================

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "Pending",
      "Confirmed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
      "Returned",
    ];

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const allowedTransitions = {
      Pending: ["Confirmed", "Cancelled"],
      Confirmed: ["Processing", "Cancelled"],
      Processing: ["Shipped"],
      Shipped: ["Delivered"],
      Delivered: ["Returned"],
      Cancelled: [],
      Returned: [],
    };

    const isAdmin = req.user?.role === "superAdmin";
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    if (!isAdmin && !allowedTransitions[order.orderStatus]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from ${order.orderStatus} to ${status}.`,
      });
    }

    order.orderStatus = status;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      data: order,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });

  }
};

// ===============================================
// CANCEL ORDER
// ===============================================

export const cancelOrder = async (req, res) => {
  try {

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      order.orderStatus !== "Pending" &&
      order.orderStatus !== "Confirmed"
    ) {
      return res.status(400).json({
        success: false,
        message: "Only Pending or Confirmed orders can be cancelled.",
      });
    }

    const orderItems = await OrderItem.find({
      orderId: order._id,
    });

    for (const item of orderItems) {

      const product = await Product.findById(item.productId);

      if (product) {
        product.stock += item.quantity;
        await product.save();
      }

    }

    order.orderStatus = "Cancelled";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully.",
      data: order,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });

  }
};

// ===============================================
// RETURN ORDER
// ===============================================

export const returnOrder = async (req, res) => {
  try {

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.orderStatus !== "Delivered") {
      return res.status(400).json({
        success: false,
        message: "Only Delivered orders can be returned.",
      });
    }

    const orderItems = await OrderItem.find({
      orderId: order._id,
    });

    for (const item of orderItems) {

      const product = await Product.findById(item.productId);

      if (product) {
        product.stock += item.quantity;
        await product.save();
      }

    }

    order.orderStatus = "Returned";
    order.paymentStatus = "Refunded";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order returned successfully.",
      data: order,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });

  }
};

// ===============================================
// DELETE ORDER
// ===============================================

export const deleteOrder = async (req, res) => {
  try {

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const orderItems = await OrderItem.find({
      orderId: order._id,
    });

    for (const item of orderItems) {

      const product = await Product.findById(item.productId);

      if (product) {
        product.stock += item.quantity;
        await product.save();
      }

    }

    await OrderItem.deleteMany({
      orderId: order._id,
    });

    await order.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Order deleted successfully.",
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
      error: error.message,
    });

  }
};

// ===============================================
// PAY ORDER (start / resume Razorpay for pending)
// ===============================================

export const payOrder = async (req, res) => {
  try {
    const { paymentMethod = "UPI" } = req.body;
    const allowedMethods = ["UPI", "Card", "NetBanking", "Wallet"];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Choose UPI, Card, NetBanking, or Wallet.",
      });
    }

    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    if (
      req.user.role !== "superAdmin" &&
      String(order.customerId) !== String(req.user.id)
    ) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    if (["Cancelled", "Returned"].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Cannot pay for cancelled or returned orders.",
      });
    }

    if (order.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "Order is already paid.",
      });
    }

    order.paymentMethod = paymentMethod;

    let razorpay;
    try {
      razorpay = await createRazorpayOrder({
        amount: order.totalAmount,
        receipt: order.orderNumber,
        notes: {
          orderId: String(order._id),
          orderNumber: order.orderNumber,
        },
      });
    } catch (rzpErr) {
      return res.status(502).json({
        success: false,
        message: rzpErr.message || "Failed to create Razorpay order.",
      });
    }

    order.razorpayOrderId = razorpay.id;
    order.paymentNote = "Awaiting Razorpay payment";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Razorpay order created. Complete payment.",
      data: order,
      razorpay: {
        key: razorpay.keyId,
        orderId: razorpay.id,
        amount: razorpay.amount,
        currency: razorpay.currency,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Payment failed.",
    });
  }
};

// ===============================================
// VERIFY RAZORPAY PAYMENT
// ===============================================

export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay payment details.",
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    if (
      req.user.role !== "superAdmin" &&
      String(order.customerId) !== String(req.user.id)
    ) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    if (order.paymentStatus === "Paid") {
      return res.status(200).json({
        success: true,
        message: "Order already paid.",
        data: order,
      });
    }

    if (
      order.razorpayOrderId &&
      order.razorpayOrderId !== razorpay_order_id
    ) {
      return res.status(400).json({
        success: false,
        message: "Razorpay order mismatch.",
      });
    }

    const valid = verifyRazorpaySignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!valid) {
      order.paymentStatus = "Failed";
      order.paymentNote = "Razorpay signature verification failed";
      await order.save();
      return res.status(400).json({
        success: false,
        message: "Payment verification failed.",
      });
    }

    order.paymentStatus = "Paid";
    order.paymentId = razorpay_payment_id;
    order.razorpayOrderId = razorpay_order_id;
    order.paidAt = new Date();
    order.paymentNote = `Paid via Razorpay (${order.paymentMethod})`;
    if (order.orderStatus === "Pending") {
      order.orderStatus = "Confirmed";
    }
    await order.save();

    try {
      const customer = await User.findById(order.customerId).select("email");
      await sendPaymentReceipt({
        to: customer?.email,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        paymentId: order.paymentId,
      });
    } catch (mailErr) {
      console.error("Payment receipt email failed:", mailErr.message);
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully.",
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Payment verification failed.",
    });
  }
};

export const getRazorpayConfig = async (req, res) => {
  return res.status(200).json({
    success: true,
    configured: isRazorpayConfigured(),
    keyId: getRazorpayKeyId(),
  });
};

// ===============================================
// UPDATE PAYMENT STATUS (vendor/admin)
// ===============================================

export const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus, paymentNote } = req.body;
    const allowed = ["Pending", "Paid", "Failed", "Refunded"];

    if (!allowed.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    if (req.user.role === "vendor") {
      const store = await Store.findById(order.storeId);
      if (!store || String(store.vendorId) !== String(req.user.id)) {
        return res.status(403).json({
          success: false,
          message: "You can only update payments for your store orders.",
        });
      }
    }

    order.paymentStatus = paymentStatus;
    if (paymentNote) order.paymentNote = paymentNote;

    if (paymentStatus === "Paid") {
      order.paidAt = order.paidAt || new Date();
      order.paymentId = order.paymentId || `PAY-${Date.now()}-${randomInt(1000, 10000)}`;
      if (order.orderStatus === "Pending") order.orderStatus = "Confirmed";
      order.paymentNote = order.paymentNote || "Marked paid by store/admin";
    }

    if (paymentStatus === "Refunded") {
      order.paymentNote = paymentNote || "Refunded by store/admin";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment status updated.",
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update payment.",
    });
  }
};
