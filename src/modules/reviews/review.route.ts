import { Router } from "express";

import {
  createReview,
  getMyReviews,
  getAllReviewsForAdmin,
  deleteReviewByAdmin,
} from "./review.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();

router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  createReview
);

router.get(
  "/my-reviews",
  verifyToken,
  verifyRole("USER"),
  getMyReviews
);

// Admin Review Management
router.get(
  "/admin/all",
  verifyToken,
  verifyRole("ADMIN"),
  getAllReviewsForAdmin
);

router.delete(
  "/admin/:id",
  verifyToken,
  verifyRole("ADMIN"),
  deleteReviewByAdmin
);

export default router;
