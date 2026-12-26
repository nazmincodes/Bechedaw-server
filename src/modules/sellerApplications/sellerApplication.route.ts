import { Router } from "express";
import multer from "multer";
import {
  createSellerApplication,
  getMySellerApplication,
  approveSellerApplication,
  rejectSellerApplication,
  getAllSellerApplications,
  getMySellerProfile,
  updateMySellerProfile,
} from "./sellerApplication.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) callback(null, true);
    else callback(new Error("Only JPG, PNG, and WEBP document images are allowed."));
  },
});

// Create Seller Application (Only User)
router.post(
  "/",
  verifyToken,
  verifyRole("USER"),
  upload.single("document"),
  createSellerApplication
);
// Get own application status (applicant only)
router.get("/my-application", verifyToken, verifyRole("USER"), getMySellerApplication);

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