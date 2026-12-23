import { Router } from "express";

import {
  getAllListings,
  getAllListingsForAdmin,
  getSingleListing,
  createListing,
  approveListing,
  getSellerListings,
  updateListing,
  deleteListing,
  rejectListing,
} from "./listing.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();

// Get All Approved Listings with Search, Filter, Sorting & Pagination
router.get("/", getAllListings);

// Get Seller's Own Listings
router.get(
  "/my-listings",
  verifyToken,
  verifyRole("SELLER"),
  getSellerListings
);

// Get All Listings for Admin
router.get(
  "/admin/all",
  verifyToken,
  verifyRole("ADMIN"),
  getAllListingsForAdmin
);

// Create New Listing (Only Seller)
router.post(
  "/",
  verifyToken,
  verifyRole("SELLER"),
  createListing
);

// Approve Listing (Only Admin)
router.patch(
  "/:id/approve",
  verifyToken,
  verifyRole("ADMIN"),
  approveListing
);

// Reject Listing (Only Admin)
router.patch(
  "/:id/reject",
  verifyToken,
  verifyRole("ADMIN"),
  rejectListing
);

// Update Seller's Own Listing
router.patch(
  "/:id",
  verifyToken,
  verifyRole("SELLER"),
  updateListing
);

// Delete Seller's Own Listing
router.delete(
  "/:id",
  verifyToken,
  verifyRole("SELLER"),
  deleteListing
);

// Get Single Listing Details
router.get("/:id", getSingleListing);

export default router;
