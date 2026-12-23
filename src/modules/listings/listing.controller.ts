import { Request, Response } from "express";
import Listing from "./listing.model.js";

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
      location,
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
    // Filter by location
    if (location) {
      filter.location = {
        $regex: String(location).trim(),
        $options: "i",
      };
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
    } else if (sort === "popular") {
      sortOption = { views: -1, createdAt: -1 };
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

// Get Seller's Own Listings
export const getSellerListings = async (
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

    const listings = await Listing.find({
      seller: authReq.user.id,
    })
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Your listings retrieved successfully",
      data: listings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your listings",
    });
  }
};

// Update Seller's Own Listing
export const updateListing = async (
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

    const { id } = req.params;

    const listing = await Listing.findOne({
      _id: id,
      seller: authReq.user.id,
    });

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found or you are not authorized.",
      });
    }

    if (listing.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending listings can be updated.",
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

    if (title !== undefined) listing.title = title;
    if (description !== undefined) listing.description = description;
    if (price !== undefined) listing.price = price;
    if (condition !== undefined) listing.condition = condition;
    if (images !== undefined) listing.images = images;
    if (category !== undefined) listing.category = category;
    if (location !== undefined) listing.location = location;

    await listing.save();

    return res.status(200).json({
      success: true,
      message: "Listing updated successfully.",
      data: listing,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update listing.",
    });
  }
};

// Delete Seller's Own Listing
export const deleteListing = async (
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

    const { id } = req.params;

    const listing = await Listing.findOne({
      _id: id,
      seller: authReq.user.id,
    });

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found or you are not authorized.",
      });
    }

    if (listing.status === "SOLD") {
      return res.status(400).json({
        success: false,
        message: "Sold listings cannot be deleted.",
      });
    }

    await Listing.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Listing deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete listing.",
    });
  }
};

// Reject Listing (Only Admin)
export const rejectListing = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason.",
      });
    }

    const listing = await Listing.findById(id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    if (listing.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending listings can be rejected.",
      });
    }

    listing.status = "REJECTED";
    listing.rejectionReason = rejectionReason;

    await listing.save();

    return res.status(200).json({
      success: true,
      message: "Listing rejected successfully.",
      data: listing,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reject listing.",
    });
  }
};

// Get Single Listing Details
export const getSingleListing = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const listing = await Listing.findOneAndUpdate(
      {
        _id: id,
        status: "APPROVED",
      },
      {
        $inc: { views: 1 },
      },
      {
        new: true,
      }
    )
      .populate("category", "name slug")
      .populate("seller", "name profileImage");

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Listing details retrieved successfully",
      data: listing,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve listing details",
    });
  }
};

// Get All Listings (Only Admin)
export const getAllListingsForAdmin = async (
  req: Request,
  res: Response
) => {
  try {
    const { status, search } = req.query;

    const filter: any = {};

    if (status && status !== "ALL") {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const listings = await Listing.find(filter)
      .populate("category", "name slug")
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "All listings retrieved successfully",
      data: listings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve listings",
    });
  }
};

