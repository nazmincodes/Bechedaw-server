import { Request, Response } from "express";
import Listing from "./listing.model";

// Get All Approved Listings
export const getAllListings = async (
  req: Request,
  res: Response
) => {
  try {
    const listings = await Listing.find({
      status: "APPROVED",
    })
      .populate("category", "name slug")
      .populate("seller", "name profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Listings retrieved successfully",
      data: listings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve listings",
    });
  }
};

// Create New Listing
export const createListing = async (
  req: Request,
  res: Response
) => {
  try {
    const authReq = req as Request & {
      user?: {
        id: string;
        role: string;
      };
    };

    if (!authReq.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const {
      title,
      description,
      price,
      condition,
      images,
      category,
      location,
    } = req.body;

    const listing = await Listing.create({
      title,
      description,
      price,
      condition,
      images,
      category,
      seller: authReq.user.id,
      location,
    });

    res.status(201).json({
      success: true,
      message: "Listing created successfully. Waiting for admin approval.",
      data: listing,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create listing",
    });
  }
};

// Approve Listing (Only Admin)
export const approveListing = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    if (listing.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "This listing has already been processed",
      });
    }

    listing.status = "APPROVED";
    await listing.save();

    return res.status(200).json({
      success: true,
      message: "Listing approved successfully",
      data: listing,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to approve listing",
    });
  }
};