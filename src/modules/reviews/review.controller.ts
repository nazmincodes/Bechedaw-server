import { Request, Response } from "express";
import Review from "./review.model.js";
import Order from "../orders/order.model.js";

// Create Review
export const createReview = async (
  req: Request,
  res: Response
) => {
  try {
    const authReq = req as Request & {
      user?: {
        id: string;
        role: string;
      };
    };

    if (!authReq.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const buyer = authReq.user.id;
    const { orderId, rating, comment } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.buyer.toString() !== buyer) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to review this order",
      });
    }

    if (order.orderStatus !== "DELIVERED") {
      return res.status(400).json({
        success: false,
        message: "You can review only delivered orders",
      });
    }

    const existingReview = await Review.findOne({
      order: orderId,
      buyer,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this order",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    const review = await Review.create({
      buyer,
      seller: order.seller,
      listing: order.listing,
      order: order._id,
      rating,
      comment,
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to submit review",
    });
  }
};

// Get Buyer's Reviews
export const getMyReviews = async (
  req: Request,
  res: Response
) => {
  try {
    const authReq = req as Request & {
      user?: {
        id: string;
        role: string;
      };
    };

    if (!authReq.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const reviews = await Review.find({
      buyer: authReq.user.id,
    })
      .populate("listing", "title images price")
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Your reviews retrieved successfully",
      data: reviews,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve reviews",
    });
  }
};
// Admin: Get All Reviews
export const getAllReviewsForAdmin = async (
  req: Request,
  res: Response
) => {
  try {
    const reviews = await Review.find()
      .populate("buyer", "name email")
      .populate("seller", "name email")
      .populate("listing", "title images price")
      .populate("order", "totalAmount orderStatus")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "All reviews retrieved successfully",
      data: reviews,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve reviews",
    });
  }
};

// Admin: Delete Review
export const deleteReviewByAdmin = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review = await Review.findByIdAndDelete(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
};
