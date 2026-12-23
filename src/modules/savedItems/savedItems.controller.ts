import { Request, Response } from "express";
import mongoose from "mongoose";
import SavedItem from "./savedItems.model.js";
import Listing from "../listings/listing.model.js";

// Add Saved Item
export const addSavedItem = async (
  req: Request,
  res: Response
) => {
  try {
    const authReq = req as Request & {
      user?: { id: string; role: string };
    };

    if (!authReq.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const listingId = String(req.params.listingId);

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

    const listing = await Listing.findOne({
      _id: listingId,
      status: "APPROVED",
    });

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const existingItem = await SavedItem.findOne({
      buyer: authReq.user.id,
      listing: listingId,
    });

    if (existingItem) {
      return res.status(400).json({
        success: false,
        message: "Product already saved",
      });
    }

    const savedItem = await SavedItem.create({
      buyer: authReq.user.id,
      listing: listingId,
    });

    return res.status(201).json({
      success: true,
      message: "Product saved successfully",
      data: savedItem,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to save product",
    });
  }
};

// Get My Saved Items
export const getMySavedItems = async (
  req: Request,
  res: Response
) => {
  try {
    const authReq = req as Request & {
      user?: { id: string; role: string };
    };

    if (!authReq.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const savedItems = await SavedItem.find({
      buyer: authReq.user.id,
    })
      .populate("listing")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Saved items retrieved successfully",
      data: savedItems,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve saved items",
    });
  }
};

// Remove Saved Item
export const removeSavedItem = async (
  req: Request,
  res: Response
) => {
  try {
    const authReq = req as Request & {
      user?: { id: string; role: string };
    };

    if (!authReq.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

const listingId = String(req.params.listingId);
    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

    const savedItem = await SavedItem.findOneAndDelete({
      buyer: authReq.user.id,
      listing: listingId,
    });

    if (!savedItem) {
      return res.status(404).json({
        success: false,
        message: "Saved item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Saved item removed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove saved item",
    });
  }
};