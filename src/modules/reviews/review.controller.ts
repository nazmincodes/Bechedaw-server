import { Request, Response } from "express";
import Review from "./review.model";
import Order from "../orders/order.model";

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

    // Find Order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check Buyer
    if (order.buyer.toString() !== buyer) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to review this order",
      });
    }

    // Check Delivery Status
    if (order.orderStatus !== "DELIVERED") {
      return res.status(400).json({
        success: false,
        message: "You can review only delivered orders",
      });
    }

    // Check Existing Review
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

    // Validate Rating
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // Create Review
    const review = await Review.create({
      buyer,
      seller: order.seller,
      listing: order.listing,
      order: order._id,
      rating,
      comment,
    });

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to submit review",
    });
  }
};