import { Router } from "express";

import {
  createOrder,
  getBuyerOrders,
  getSellerOrders,
  updateOrderStatus,
} from "./order.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

// Create New Order (Only Buyer)
router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  createOrder
);

// Get Buyer Orders
router.get(
  "/my-orders",
  verifyToken,
  verifyRole("USER"),
  getBuyerOrders
);

// Get Seller Orders
router.get(
  "/seller",
  verifyToken,
  verifyRole("SELLER"),
  getSellerOrders
);

// Update Order Status
router.patch(
  "/:id/status",
  verifyToken,
  verifyRole("SELLER"),
  updateOrderStatus
);

export default router;