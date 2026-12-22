import { Router } from "express";

import {
  createPayment,
  getAllPayments,
} from "./payment.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

// Create Payment (Only Buyer)
router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  createPayment
);

// Get All Transactions (Only Admin)
router.get(
  "/admin/all",
  verifyToken,
  verifyRole("ADMIN"),
  getAllPayments
);

export default router;