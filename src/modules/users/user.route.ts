import { Router } from "express";

import {
  getUserProfile,
  getAllUsers,
  toggleUserBlock,
  toggleSellerSuspension,
  toggleUserVerification,
} from "./user.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();

// Get Own User Profile
router.get("/me", verifyToken, getUserProfile);

// Get All Users (Only Admin)
router.get(
  "/admin/all",
  verifyToken,
  verifyRole("ADMIN"),
  getAllUsers
);

// Block or Unblock User (Only Admin)
router.patch(
  "/admin/:id/block",
  verifyToken,
  verifyRole("ADMIN"),
  toggleUserBlock
);

// Suspend or Reactivate Seller (Only Admin)
router.patch(
  "/admin/:id/suspend",
  verifyToken,
  verifyRole("ADMIN"),
  toggleSellerSuspension
);
// Verify or Unverify User Account
router.patch(
  "/admin/:id/verify",
  verifyToken,
  verifyRole("ADMIN"),
  toggleUserVerification
);

export default router;