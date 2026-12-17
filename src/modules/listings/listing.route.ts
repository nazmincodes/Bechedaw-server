import { Router } from "express";

import {
  getAllListings,
  createListing,
  approveListing,
  getSellerListings,
  updateListing,
  deleteListing,
} from "./listing.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

// Get All Approved Listings
router.get("/", getAllListings);

// Create New Listing (Only Seller)
router.post(
  "/",
  verifyToken,
  verifyRole("SELLER"),
  createListing
); 

// Get Seller's Own Listings
router.get(
  "/my-listings",
  verifyToken,
  verifyRole("SELLER"),
  getSellerListings
);

// Update Seller's Own Listing
router.patch(
  "/:id",
  verifyToken,
  verifyRole("SELLER"),
  updateListing
);

// Approve Listing (Only Admin)
router.patch(
  "/:id/approve",
  verifyToken,
  verifyRole("ADMIN"),
  approveListing
);
// Delete Seller's Own Listing
router.delete(
  "/:id",
  verifyToken,
  verifyRole("SELLER"),
  deleteListing
);

export default router;