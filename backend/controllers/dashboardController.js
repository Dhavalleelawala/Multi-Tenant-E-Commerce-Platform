/**
 * Platform dashboard stats for Super Admin (users, orders, sales, 7-day series).
 */
import User from "../models/userModel.js";
import Product from "../models/productModel.js";
import Store from "../models/storeModel.js";
import { Order } from "../models/orderModel.js";

export const getDashboardStats = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      usersCount,
      ordersCount,
      storesCount,
      productsCount,
      stockAgg,
      salesAgg,
      todayOrders,
      todaySalesAgg,
      dailyOrders,
    ] = await Promise.all([
      User.countDocuments(),
      Order.countDocuments(),
      Store.countDocuments(),
      Product.countDocuments(),
      Product.aggregate([
        { $group: { _id: null, totalStock: { $sum: "$stock" } } },
      ]),
      Order.aggregate([
        {
          $match: {
            paymentStatus: { $in: ["Paid"] },
          },
        },
        { $group: { _id: null, totalSales: { $sum: "$totalAmount" } } },
      ]),
      Order.countDocuments({ createdAt: { $gte: startOfToday } }),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfToday },
            paymentStatus: "Paid",
          },
        },
        { $group: { _id: null, totalSales: { $sum: "$totalAmount" } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            orders: { $sum: 1 },
            sales: {
              $sum: {
                $cond: [
                  { $eq: ["$paymentStatus", "Paid"] },
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const dayMap = Object.fromEntries(
      dailyOrders.map((day) => [day._id, day])
    );

    const dailyReport = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo);
      date.setDate(sevenDaysAgo.getDate() + i);
      const key = date.toISOString().slice(0, 10);
      dailyReport.push({
        date: key,
        orders: dayMap[key]?.orders || 0,
        sales: dayMap[key]?.sales || 0,
      });
    }

    return res.status(200).json({
      message: "Dashboard stats fetched successfully",
      stats: {
        users: usersCount,
        orders: ordersCount,
        stores: storesCount,
        products: productsCount,
        stock: stockAgg[0]?.totalStock || 0,
        sales: salesAgg[0]?.totalSales || 0,
        todayOrders,
        todaySales: todaySalesAgg[0]?.totalSales || 0,
      },
      dailyReport,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message || "Failed to load dashboard stats",
    });
  }
};
