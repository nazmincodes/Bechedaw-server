import { Router } from "express";
import multer from "multer";

import {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  toggleUserBlock,
  toggleSellerSuspension,
  toggleUserVerification,
} from "./user.controller.js";

import { uploadProfileImage } from "./profileImage.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();

// Multer Configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
  },
});

// Get Own User Profile
router.get("/me", verifyToken, getUserProfile);

// Update Own Profile
router.patch("/me", verifyToken, updateUserProfile);

// Upload Own Profile Image
router.post(
  "/profile-image",
  verifyToken,
  upload.single("image"),
  uploadProfileImage
);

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