import Listing from "../listings/listing.model.js";
import { Request, Response } from "express";
import Payment from "./payment.model.js";
import Order from "../orders/order.model.js";
import User from "../users/user.model.js";
import { createSSLSession, validateSSLPayment } from "./sslcommerz.service.js";
import crypto from "crypto";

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

    if (!["STRIPE", "SSLCOMMERZ"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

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
        message: "You cannot pay for another user's order",
      });
    }
    if (order.orderStatus === "CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "Cancelled orders cannot be paid",
      });
    }

    if (order.paymentStatus === "PAID") {
      return res.status(400).json({
        success: false,
        message: "This order has already been paid",
      });
    }

    // Reuse existing pending payment
    const existingPayment = await Payment.findOne({
      order: order._id,
      paymentMethod,
      status: "PENDING",
    });

    if (existingPayment) {
      return res.status(200).json({
        success: true,
        message: "Pending payment already exists",
        data: existingPayment,
      });
    }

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
    console.error("Create payment error:", error);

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

    if (status && status !== "ALL") {
      filter.status = status;
    }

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
    console.error("Get payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve transactions",
    });
  }
};


// Initiate SSLCommerz Payment
export const initiateSSLPayment = async (
  req: Request,
  res: Response
) => {
  let payment: any = null;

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

    const { orderId } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.buyer.toString() !== authReq.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot pay for another user's order",
      });
    }

    if (order.paymentStatus === "PAID") {
      return res.status(400).json({
        success: false,
        message: "Order is already paid",
      });
    }


    if (order.totalAmount < 10 || order.totalAmount > 500000) {
      return res.status(400).json({
        success: false,
        message: "Payment amount must be between 10 and 500000 BDT",
      });
    }

    const buyer = await User.findById(authReq.user.id);

    if (!buyer) {
      return res.status(404).json({
        success: false,
        message: "Buyer not found",
      });
    }

    const buyerPhone = buyer.phone || order.phone;

    if (!buyerPhone) {
      return res.status(400).json({
        success: false,
        message: "Buyer phone number is required",
      });
    }

    // Reuse an existing pending SSLCommerz payment
    payment = await Payment.findOne({
      order: order._id,
      paymentMethod: "SSLCOMMERZ",
      status: "PENDING",
    });

    // Create a new payment only if no pending payment exists
    if (!payment) {
      payment = await Payment.create({
        order: order._id,
        buyer: order.buyer,
        seller: order.seller,
        amount: order.totalAmount,
        currency: "BDT",
        paymentMethod: "SSLCOMMERZ",
        status: "PENDING",
      });

      const tranId = `BC-${payment._id}-${crypto.randomUUID()}`;

      payment.transactionId = tranId;
      await payment.save();
    }

    const backendUrl = process.env.BACKEND_URL;
    const frontendUrl = process.env.FRONTEND_URL;

    if (!backendUrl || !frontendUrl) {
      throw new Error("BACKEND_URL or FRONTEND_URL is missing");
    }

    const sessionData = {
      total_amount: payment.amount,
      currency: payment.currency,
      tran_id: payment.transactionId,

      success_url: `${backendUrl}/api/payments/sslcommerz/success`,
      fail_url: `${backendUrl}/api/payments/sslcommerz/fail`,
      cancel_url: `${backendUrl}/api/payments/sslcommerz/cancel?tran_id=${encodeURIComponent(payment.transactionId)}`,
      ipn_url: `${backendUrl}/api/payments/sslcommerz/ipn`,

      shipping_method: "Courier",
      product_name: "Bechedaw Marketplace Order",
      product_category: "Pre-owned Goods",
      product_profile: "general",

      cus_name: buyer.name,
      cus_email: buyer.email,
      cus_add1: order.deliveryAddress,
      cus_city: "Dhaka",
      cus_country: "Bangladesh",
      cus_phone: buyerPhone,

      ship_name: buyer.name,
      ship_add1: order.deliveryAddress,
      ship_city: "Dhaka",
      ship_postcode: "1200",
      ship_country: "Bangladesh",
    };

    const response = await createSSLSession(sessionData);

    if (!response?.GatewayPageURL) {
      payment.status = "FAILED";
      await payment.save();

      return res.status(400).json({
        success: false,
        message: "Failed to initialize SSLCommerz payment",
        data: response,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment session created successfully",
      data: {
        paymentId: payment._id,
        gatewayUrl: response.GatewayPageURL,
      },
    });
  } catch (error) {
    console.error("SSLCommerz Initialization Error:", error);

    if (payment && payment.status === "PENDING") {
      payment.status = "FAILED";
      await payment.save();
    }

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to initialize SSLCommerz payment",
    });
  }
};


// Common Payment Verification Function
const verifyAndCompletePayment = async (
  tranId: string,
  valId: string
) => {
  const payment = await Payment.findOne({
    transactionId: tranId,
  });

  if (!payment) {
    return false;
  }

  // Already successful
  if (payment.status === "SUCCESS") {
    return true;
  }

  // Failed or refunded payment cannot become successful
  if (payment.status !== "PENDING") {
    return false;
  }

  const validation = await validateSSLPayment(valId);

  if (
    !["VALID", "VALIDATED"].includes(validation.status) ||
    Number(validation.amount) !== Number(payment.amount) ||
    validation.currency !== payment.currency ||
    validation.tran_id !== payment.transactionId
  ) {
    return false;
  }

  const order = await Order.findById(payment.order);

  if (!order) {
    return false;
  }

  if (order.paymentStatus === "PAID") {
    return false;
  }
      if (order.orderStatus === "CANCELLED") {
      return false;
    }

    const listing = await Listing.findOneAndUpdate(
      {
        _id: order.listing,
        status: "APPROVED",
      },
      {
        $set: { status: "SOLD" },
      },
      { new: true }
    );

    if (!listing) {
      return false;
    }

  // Atomically update payment status
  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      paymentStatus: "UNPAID",
      orderStatus: { $ne: "CANCELLED" },
    },
    {
      $set: {
        paymentStatus: "PAID",
        orderStatus: "CONFIRMED",
      },
    },
    { new: true }
  );

  if (!updatedOrder) {
    await Listing.findOneAndUpdate(
      {
        _id: listing._id,
        status: "SOLD",
      },
      {
        $set: { status: "APPROVED" },
      }
    );

    return false;
  }

  const updatedPayment = await Payment.findOneAndUpdate(
    {
      _id: payment._id,
      status: "PENDING",
    },
    {
      $set: { status: "SUCCESS" },
    },
    { new: true }
  );

  if (!updatedPayment) {
    return false;
  }

  return true;
};

// SSLCommerz Success Callback
export const sslPaymentSuccess = async (
  req: Request,
  res: Response
) => {
  try {
    const { tran_id, val_id } = req.body;

    if (!tran_id || !val_id) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/dashboard/orders?payment=failed`
      );
    }

    const isSuccessful = await verifyAndCompletePayment(
      tran_id,
      val_id
    );

    return res.redirect(
      `${process.env.FRONTEND_URL}/dashboard/orders?payment=${isSuccessful ? "success" : "failed"
      }`
    );
  } catch (error) {
    console.error("SSLCommerz success error:", error);

    return res.redirect(
      `${process.env.FRONTEND_URL}/dashboard/orders?payment=failed`
    );
  }
};


// SSLCommerz Fail Callback
export const sslPaymentFail = async (
  req: Request,
  res: Response
) => {
  try {
    const { tran_id } = req.body;

    if (tran_id) {
      await Payment.findOneAndUpdate(
        {
          transactionId: tran_id,
          status: "PENDING",
        },
        {
          $set: { status: "FAILED" },
        }
      );
    }

    return res.redirect(
      `${process.env.FRONTEND_URL}/dashboard/orders?payment=failed`
    );
  } catch (error) {
    console.error("SSLCommerz fail error:", error);

    return res.redirect(
      `${process.env.FRONTEND_URL}/dashboard/orders?payment=failed`
    );
  }
};


// SSLCommerz Cancel Callback
export const sslPaymentCancel = async (
  req: Request,
  res: Response
) => {
  try {
    const tran_id = req.body?.tran_id || req.query?.tran_id;

    if (tran_id) {
      await Payment.findOneAndUpdate(
        {
          transactionId: tran_id,
          status: "PENDING",
        },
        {
          $set: { status: "FAILED" },
        }
      );
    }

    return res.redirect(
      `${process.env.FRONTEND_URL}/dashboard`
    );
  } catch (error) {
    console.error("SSLCommerz cancel error:", error);

    return res.redirect(
      `${process.env.FRONTEND_URL}/dashboard`
    );
  }
};

// SSLCommerz IPN Callback
export const sslPaymentIPN = async (
  req: Request,
  res: Response
) => {
  try {
    const { tran_id, val_id } = req.body;

    if (!tran_id || !val_id) {
      return res.status(400).json({
        success: false,
        message: "Invalid IPN data",
      });
    }

    const isSuccessful = await verifyAndCompletePayment(
      tran_id,
      val_id
    );

    if (!isSuccessful) {
      return res.status(400).json({
        success: false,
        message: "Payment validation failed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
    });
  } catch (error) {
    console.error("SSLCommerz IPN error:", error);

    return res.status(500).json({
      success: false,
      message: "IPN processing failed",
    });
  }
};