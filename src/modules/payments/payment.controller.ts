import { Request, Response } from "express";
import Payment from "./payment.model";
import Order from "../orders/order.model";

// Create Payment Record
export const createPayment = async (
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

    const { orderId, paymentMethod } = req.body;

    // Check Payment Method
    if (!["STRIPE", "SSLCOMMERZ"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Find Order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check Order Ownership
    if (order.buyer.toString() !== buyer) {
      return res.status(403).json({
        success: false,
        message: "You cannot pay for another user's order",
      });
    }

    // Check Existing Payment
    if (order.paymentStatus === "PAID") {
      return res.status(400).json({
        success: false,
        message: "This order has already been paid",
      });
    }

    // Create Pending Payment
    const payment = await Payment.create({
      order: order._id,
      buyer: order.buyer,
      seller: order.seller,
      amount: order.totalAmount,
      paymentMethod,
      status: "PENDING",
    });

    return res.status(201).json({
      success: true,
      message: "Payment record created successfully",
      data: payment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create payment",
    });
  }
};

// Get All Payments (Admin)
export const getAllPayments = async (
  req: Request,
  res: Response
) => {
  try {
    const { status, paymentMethod } = req.query;

    const filter: any = {};

    // Filter by Payment Status
    if (status && status !== "ALL") {
      filter.status = status;
    }

    // Filter by Payment Method
    if (paymentMethod && paymentMethod !== "ALL") {
      filter.paymentMethod = paymentMethod;
    }

    const payments = await Payment.find(filter)
      .populate("order", "orderStatus paymentStatus")
      .populate("buyer", "name email")
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "All transactions retrieved successfully",
      data: payments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve transactions",
    });
  }
};