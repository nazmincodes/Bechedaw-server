import { Router } from "express";

import {
  createPayment,
  getAllPayments,
  initiateSSLPayment,
  sslPaymentSuccess,
  sslPaymentFail,
  sslPaymentCancel,
  sslPaymentIPN,
} from "./payment.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();

// SSLCommerz Callbacks (No Login Required)
router.post("/sslcommerz/success", sslPaymentSuccess);
router.post("/sslcommerz/fail", sslPaymentFail);
router.get("/sslcommerz/cancel", sslPaymentCancel);
router.post("/sslcommerz/cancel", sslPaymentCancel);
router.post("/sslcommerz/ipn", sslPaymentIPN);

// Create Payment Record
router.post(
  "/",
  verifyToken,
  verifyRole("USER", "SELLER"),
  createPayment
);

// Initiate SSLCommerz Payment
router.post(
  "/sslcommerz/initiate",
  verifyToken,
  verifyRole("USER"),
  initiateSSLPayment
);

// Get All Transactions (Admin)
router.get(
  "/admin/all",
  verifyToken,
  verifyRole("ADMIN"),
  getAllPayments
);

export default router;