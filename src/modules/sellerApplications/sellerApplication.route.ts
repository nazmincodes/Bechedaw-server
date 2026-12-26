import { Router } from "express";
import {
  createSellerApplication,
  approveSellerApplication,
  rejectSellerApplication,
  getAllSellerApplications,
  getMySellerProfile,
  updateMySellerProfile,
} from "./sellerApplication.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();

// Create Seller Application (Only User)
router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  createSellerApplication
);
// Get Own Seller Profile
router.get(
  "/me",
  verifyToken,
  verifyRole("SELLER"),
  getMySellerProfile
);

// Update Own Seller Profile
router.patch(
  "/me",
  verifyToken,
  verifyRole("SELLER"),
  updateMySellerProfile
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