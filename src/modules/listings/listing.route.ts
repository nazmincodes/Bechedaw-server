import { Router } from "express";

import {
  getAllListings,
  createListing,
  approveListing,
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

// Approve Listing (Only Admin)
router.patch(
  "/:id/approve",
  verifyToken,
  verifyRole("ADMIN"),
  approveListing
);

export default router;