import { Router } from "express";
import {
  createReview,
  getMyReviews,
} from "./review.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

// Create Review
router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  createReview
);

// Get My Reviews
router.get(
  "/my-reviews",
  verifyToken,
  verifyRole("USER"),
  getMyReviews
);

export default router;