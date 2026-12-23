import { Request, Response } from "express";

import User from "../users/user.model.js";
import Listing from "../listings/listing.model.js";
import Order from "../orders/order.model.js";
import SellerApplication from "../sellerApplications/sellerApplication.model.js";

export const getAdminAnalytics = async (
  req: Request,
  res: Response
) => {
  try {
    const [
      totalUsers,
      totalSellers,
      totalAdmins,
      totalListings,
      approvedListings,
      pendingListings,
      rejectedListings,
      soldListings,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      revenueResult,
      monthlyRevenue,
      orderStatusDistribution,
      popularCategories,
      sellerAnalytics,
      sellerApplicationTrends,
    ] = await Promise.all([
      // Basic User Analytics
      User.countDocuments({ role: "USER" }),
      User.countDocuments({ role: "SELLER" }),
      User.countDocuments({ role: "ADMIN" }),

      // Basic Listing Analytics
      Listing.countDocuments(),
      Listing.countDocuments({ status: "APPROVED" }),
      Listing.countDocuments({ status: "PENDING" }),
      Listing.countDocuments({ status: "REJECTED" }),
      Listing.countDocuments({ status: "SOLD" }),

      // Basic Order Analytics
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "PENDING" }),
      Order.countDocuments({ orderStatus: "DELIVERED" }),
      Order.countDocuments({ orderStatus: "CANCELLED" }),

      // Total Revenue
      Order.aggregate([
        { $match: { paymentStatus: "PAID" } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
          },
        },
      ]),

      // 1. Monthly Revenue and Sales Trends
      Order.aggregate([
        { $match: { paymentStatus: "PAID" } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
              },
            },
            totalSales: { $sum: 1 },
            totalRevenue: { $sum: "$totalAmount" },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // 2. Order Status Distribution
      Order.aggregate([
        {
          $group: {
            _id: "$orderStatus",
            total: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),

      // 3. Popular Categories
      Listing.aggregate([
        { $match: { status: "APPROVED" } },
        {
          $group: {
            _id: "$category",
            totalListings: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: "categories",
            localField: "_id",
            foreignField: "_id",
            as: "category",
          },
        },
        { $unwind: "$category" },
        {
          $project: {
            _id: 0,
            categoryId: "$category._id",
            categoryName: "$category.name",
            totalListings: 1,
          },
        },
        { $sort: { totalListings: -1 } },
      ]),

      // 4. Seller-wise Listings, Orders and Revenue
      User.aggregate([
        { $match: { role: "SELLER" } },
        {
          $lookup: {
            from: "listings",
            localField: "_id",
            foreignField: "seller",
            as: "listings",
          },
        },
        {
          $lookup: {
            from: "orders",
            localField: "_id",
            foreignField: "seller",
            as: "orders",
          },
        },
        {
          $project: {
            _id: 1,
            name: 1,
            email: 1,
            totalListings: { $size: "$listings" },
            totalOrders: { $size: "$orders" },
            totalRevenue: {
              $sum: {
                $map: {
                  input: {
                    $filter: {
                      input: "$orders",
                      as: "order",
                      cond: {
                        $eq: ["$$order.paymentStatus", "PAID"],
                      },
                    },
                  },
                  as: "order",
                  in: "$$order.totalAmount",
                },
              },
            },
          },
        },
        { $sort: { totalRevenue: -1 } },
      ]),

      // 5. Seller Application Approval Trends
      SellerApplication.aggregate([
        {
          $group: {
            _id: {
              month: {
                $dateToString: {
                  format: "%Y-%m",
                  date: "$createdAt",
                },
              },
              status: "$status",
            },
            total: { $sum: 1 },
          },
        },
        {
          $group: {
            _id: "$_id.month",
            totalApplications: { $sum: "$total" },
            pending: {
              $sum: {
                $cond: [
                  { $eq: ["$_id.status", "PENDING"] },
                  "$total",
                  0,
                ],
              },
            },
            approved: {
              $sum: {
                $cond: [
                  { $eq: ["$_id.status", "APPROVED"] },
                  "$total",
                  0,
                ],
              },
            },
            rejected: {
              $sum: {
                $cond: [
                  { $eq: ["$_id.status", "REJECTED"] },
                  "$total",
                  0,
                ],
              },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const totalRevenue =
      revenueResult.length > 0
        ? revenueResult[0].totalRevenue
        : 0;

    return res.status(200).json({
      success: true,
      message: "Admin analytics retrieved successfully",

      data: {
        users: {
          total: totalUsers,
          sellers: totalSellers,
          admins: totalAdmins,
        },

        listings: {
          total: totalListings,
          approved: approvedListings,
          pending: pendingListings,
          rejected: rejectedListings,
          sold: soldListings,
        },

        orders: {
          total: totalOrders,
          pending: pendingOrders,
          delivered: deliveredOrders,
          cancelled: cancelledOrders,
        },

        revenue: {
          total: totalRevenue,
          currency: "BDT",
        },

        advancedAnalytics: {
          monthlyRevenue,
          orderStatusDistribution,
          popularCategories,
          sellerAnalytics,
          sellerApplicationTrends,
        },
      },
    });
  } catch (error) {
    console.error("Admin Analytics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve analytics",
    });
  }
};