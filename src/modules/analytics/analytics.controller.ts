import { Request, Response } from "express";

import User from "../users/user.model";
import Listing from "../listings/listing.model";
import Order from "../orders/order.model";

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
    ] = await Promise.all([
      User.countDocuments({ role: "USER" }),
      User.countDocuments({ role: "SELLER" }),
      User.countDocuments({ role: "ADMIN" }),

      Listing.countDocuments(),
      Listing.countDocuments({ status: "APPROVED" }),
      Listing.countDocuments({ status: "PENDING" }),
      Listing.countDocuments({ status: "REJECTED" }),
      Listing.countDocuments({ status: "SOLD" }),

      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "PENDING" }),
      Order.countDocuments({ orderStatus: "DELIVERED" }),
      Order.countDocuments({ orderStatus: "CANCELLED" }),

      Order.aggregate([
        {
          $match: {
            paymentStatus: "PAID",
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: "$totalAmount",
            },
          },
        },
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
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve analytics",
    });
  }
};