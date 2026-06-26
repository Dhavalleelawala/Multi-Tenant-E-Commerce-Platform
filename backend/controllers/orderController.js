import { randomInt } from "node:crypto";
import { Order, OrderItem } from "../models/orderModel.js";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";
import Store from "../models/storeModel.js";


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
      paymentStatus = "Pending",
    } = req.body;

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

    const order = await Order.create({
      orderNumber,
      customerId,
      storeId,
      subtotal,
      tax,
      shippingFee,
      totalAmount,
      paymentStatus,
      orderStatus: "Pending",
    });

    await saveOrderItems(order._id, orderItems);

    return res.status(201).json({
      success: true,
      message: "Order created successfully.",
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
// GET ALL ORDERS
// ===============================================

export const getAllOrders = async (req, res) => {
  try {

    const orders = await Order.find()
      .populate("customerId", "name email")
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

    if (!allowedTransitions[order.orderStatus].includes(status)) {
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
