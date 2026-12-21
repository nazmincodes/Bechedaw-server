import { Router } from "express";

import {
  getAllListings,
  getSingleListing,
  createListing,
  approveListing,
  getSellerListings,
  updateListing,
  deleteListing,
  rejectListing,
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

// Get Single Listing Details
router.get("/:id", getSingleListing);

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

// Delete Seller's Own Listing
router.delete(
  "/:id",
  verifyToken,
  verifyRole("SELLER"),
  deleteListing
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


export default router;