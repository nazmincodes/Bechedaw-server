import { Request, Response } from "express";
import Order from "./order.model.js";
import Listing from "../listings/listing.model.js";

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

    if (!authReq.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const { id } = req.params;
    const { orderStatus } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Buyer can only confirm delivery
    if (authReq.user.role === "USER") {
      if (order.buyer.toString() !== authReq.user.id) {
        return res.status(403).json({
          success: false,
          message: "You cannot update this order",
        });
      }

      if (
        orderStatus !== "DELIVERED" ||
        order.orderStatus !== "SHIPPED"
      ) {
        return res.status(400).json({
          success: false,
          message: "You can only confirm a shipped order as delivered",
        });
      }
    }

    // Seller can ship or cancel their own order
    else if (authReq.user.role === "SELLER") {
      if (order.seller.toString() !== authReq.user.id) {
        return res.status(403).json({
          success: false,
          message: "You cannot update this order",
        });
      }

      if (orderStatus === "SHIPPED") {
        if (
          order.orderStatus !== "CONFIRMED" ||
          order.paymentStatus !== "PAID"
        ) {
          return res.status(400).json({
            success: false,
            message: "Only paid and confirmed orders can be shipped",
          });
        }
      } else if (orderStatus === "CANCELLED") {
        if (
          order.orderStatus !== "PENDING" ||
          order.paymentStatus !== "UNPAID"
        ) {
          return res.status(400).json({
            success: false,
            message: "This order cannot be cancelled",
          });
        }
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid seller order status",
        });
      }
    }

    else {
      return res.status(403).json({
        success: false,
        message: "You do not have permission",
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
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
    });
  }
};
// Admin: Get All Orders
export const getAllOrdersForAdmin = async (
  req: Request,
  res: Response
) => {
  try {
    const { orderStatus, paymentStatus } = req.query;

    const filter: Record<string, unknown> = {};

    if (typeof orderStatus === "string" && orderStatus !== "ALL") {
      filter.orderStatus = orderStatus;
    }

    if (typeof paymentStatus === "string" && paymentStatus !== "ALL") {
      filter.paymentStatus = paymentStatus;
    }

    const orders = await Order.find(filter)
      .populate("buyer", "name email")
      .populate("seller", "name email")
      .populate("listing")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "All orders retrieved successfully",
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve orders",
    });
  }
};

// Admin: Update Order Status
export const adminUpdateOrderStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "PENDING",
      "CONFIRMED",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update order status",
    });
  }
};
