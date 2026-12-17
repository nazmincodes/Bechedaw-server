import { Router } from "express";
import { createPayment } from "./payment.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

// Create Payment (Only Logged-in User)
router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  createPayment
);

export default router;