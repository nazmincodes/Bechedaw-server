import { Router } from "express";

import {
  createOrder,
  getBuyerOrders,
  getSellerOrders,
  updateOrderStatus,
  getAllOrdersForAdmin,
  adminUpdateOrderStatus,
} from "./order.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();

// Buyer and Seller can purchase products
router.post(
  "/",
  verifyToken,
  verifyRole("USER", "SELLER"),
  createOrder
);

// Buyer and Seller can view their purchases
router.get(
  "/my-orders",
  verifyToken,
  verifyRole("USER", "SELLER"),
  getBuyerOrders
);

// Seller received orders
router.get(
  "/seller",
  verifyToken,
  verifyRole("SELLER"),
  getSellerOrders
);

// Buyer confirms delivery / Seller updates shipment
router.patch(
  "/:id/status",
  verifyToken,
  verifyRole("USER", "SELLER"),
  updateOrderStatus
);

// Admin Order Management
router.get(
  "/admin/all",
  verifyToken,
  verifyRole("ADMIN"),
  getAllOrdersForAdmin
);

router.patch(
  "/admin/:id/status",
  verifyToken,
  verifyRole("ADMIN"),
  adminUpdateOrderStatus
);

export default router;