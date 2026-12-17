
import { Router } from "express";

import {
  createOrder,
  getSellerOrders,
  updateOrderStatus,
} from "./order.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

// Create New Order (Only User)
router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  createOrder
);

// Get Seller Orders (Only Seller)
router.get(
  "/seller",
  verifyToken,
  verifyRole("SELLER"),
  getSellerOrders
);

// Update Order Status (Only Seller)
router.patch(
  "/:id/status",
  verifyToken,
  verifyRole("SELLER"),
  updateOrderStatus
);

export default router;