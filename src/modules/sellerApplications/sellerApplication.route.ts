import { Router } from "express";
import {
  createSellerApplication,
  approveSellerApplication,
  rejectSellerApplication,
  getAllSellerApplications,
} from "./sellerApplication.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

// Create Seller Application (Only User)
router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  createSellerApplication
);

// Approve Seller Application (Only Admin)
router.patch(
  "/:id/approve",
  verifyToken,
  verifyRole("ADMIN"),
  approveSellerApplication
);

// Reject Seller Application (Only Admin)
router.patch(
  "/:id/reject",
  verifyToken,
  verifyRole("ADMIN"),
  rejectSellerApplication
);
// Get All Seller Applications (Only Admin)
router.get(
  "/",
  verifyToken,
  verifyRole("ADMIN"),
  getAllSellerApplications
);
export default router;