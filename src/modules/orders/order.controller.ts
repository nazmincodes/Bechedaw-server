import { Request, Response } from "express";
import Order from "./order.model";
import Listing from "../listings/listing.model";

// Create New Order
export const createOrder = async (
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

    const { listing, deliveryAddress, phone } = req.body;

    const product = await Listing.findById(listing);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (product.status !== "APPROVED") {
      return res.status(400).json({
        success: false,
        message: "This product is not available",
      });
    }

    if (product.seller.toString() === buyer) {
      return res.status(400).json({
        success: false,
        message: "You cannot buy your own product",
      });
    }

    const order = await Order.create({
      buyer,
      seller: product.seller,
      listing: product._id,
      totalAmount: product.price,
      deliveryAddress,
      phone,
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  }
};


// Get Buyer Orders
export const getBuyerOrders = async (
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

    const orders = await Order.find({
      buyer: authReq.user.id,
    })
      .populate("listing")
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Buyer orders retrieved successfully",
      data: orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve buyer orders",
    });
  }
};


// Get Seller Orders
export const getSellerOrders = async (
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

    const orders = await Order.find({
      seller: authReq.user?.id,
    })
      .populate("buyer", "name email")
      .populate("listing")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Seller orders retrieved successfully",
      data: orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve seller orders",
    });
  }
};


// Update Order Status
export const updateOrderStatus = async (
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

    const { id } = req.params;
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "CONFIRMED",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findOne({
      _id: id,
      seller: authReq.user?.id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.orderStatus = orderStatus;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
    });
  }
};