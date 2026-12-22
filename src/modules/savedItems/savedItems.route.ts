import { Router } from "express";

import {
  addSavedItem,
  getMySavedItems,
  removeSavedItem,
} from "./savedItems.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

// Get Saved Items
router.get(
  "/",
  verifyToken,
  verifyRole("USER"),
  getMySavedItems
);

// Add Saved Item
router.post(
  "/:listingId",
  verifyToken,
  verifyRole("USER"),
  addSavedItem
);

// Remove Saved Item
router.delete(
  "/:listingId",
  verifyToken,
  verifyRole("USER"),
  removeSavedItem
);

export default router;