import { Request, Response } from "express";
import Listing from "./listing.model";

// Get All Approved Listings with Search, Filter, Sorting & Pagination
export const getAllListings = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      search,
      category,
      condition,
      minPrice,
      maxPrice,
      sort,
      page = "1",
      limit = "10",
    } = req.query;

    const filter: any = {
      status: "APPROVED",
    };

    // Search by title or description
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by category
    if (category) {
      filter.category = category;
    }

    // Filter by condition
    if (condition) {
      filter.condition = condition;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    // Sorting
    let sortOption: any = { createdAt: -1 };

    if (sort === "price_asc") {
      sortOption = { price: 1 };
    } else if (sort === "price_desc") {
      sortOption = { price: -1 };
    }

    // Pagination
    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));
    const skip = (currentPage - 1) * pageLimit;

    const totalListings = await Listing.countDocuments(filter);

    const listings = await Listing.find(filter)
      .populate("category", "name slug")
      .populate("seller", "name profileImage")
      .sort(sortOption)
      .skip(skip)
      .limit(pageLimit);

    return res.status(200).json({
      success: true,
      message: "Listings retrieved successfully",
      pagination: {
        totalListings,
        currentPage,
        totalPages: Math.ceil(totalListings / pageLimit),
        limit: pageLimit,
      },
      data: listings,
    });
  } catch (error) {
    return res.status(500).json({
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

    return res.status(201).json({
      success: true,
      message: "Listing created successfully. Waiting for admin approval.",
      data: listing,
    });
  } catch (error) {
    return res.status(500).json({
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