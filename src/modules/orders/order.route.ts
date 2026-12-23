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

router.post("/", verifyToken, verifyRole("USER"), createOrder);

router.get("/my-orders", verifyToken, verifyRole("USER"), getBuyerOrders);

router.get("/seller", verifyToken, verifyRole("SELLER"), getSellerOrders);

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

router.patch(
  "/:id/status",
  verifyToken,
  verifyRole("SELLER"),
  updateOrderStatus
);

export default router;
