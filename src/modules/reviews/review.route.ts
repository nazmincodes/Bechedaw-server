import { Router } from "express";
import { createReview } from "./review.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

// Create Review (Only Logged-in User)
router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  createReview
);

export default router;