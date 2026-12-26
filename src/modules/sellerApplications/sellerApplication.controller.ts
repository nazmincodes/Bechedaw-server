import { Request, Response } from "express";
import SellerApplication from "./sellerApplication.model.js";
import User from "../users/user.model.js";

// Create Seller Application
export const createSellerApplication = async (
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

    const user = authReq.user.id;

    const {
      businessName,
      phone,
      address,
      description,
    } = req.body;

    // Check Existing Pending Application
    const existingApplication = await SellerApplication.findOne({
      user,
      status: "PENDING",
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending application",
      });
    }

    // Create Application
    const application = await SellerApplication.create({
      user,
      businessName,
      phone,
      address,
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Seller application submitted successfully",
      data: application,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to submit seller application",
    });
  }
};

// Approve Seller Application
export const approveSellerApplication = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const application = await SellerApplication.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Seller application not found",
      });
    }

    if (application.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "This application has already been processed",
      });
    }

    // Update User Role
    await User.findByIdAndUpdate(application.user, {
      role: "SELLER",
    });

    // Update Application Status
    application.status = "APPROVED";
    await application.save();

    return res.status(200).json({
      success: true,
      message: "Seller application approved successfully",
      data: application,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to approve seller application",
    });
  }
};

// Reject Seller Application
export const rejectSellerApplication = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    const application = await SellerApplication.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Seller application not found",
      });
    }

    if (application.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "This application has already been processed",
      });
    }

    application.status = "REJECTED";
    application.rejectionReason =
      rejectionReason || "Application rejected";

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Seller application rejected successfully",
      data: application,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reject seller application",
    });
  }
};
// Get All Seller Applications (Admin Only)
export const getAllSellerApplications = async (
  req: Request,
  res: Response
) => {
  try {
    const applications = await SellerApplication.find().populate("user", "name email").sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      message: "Seller applications retrieved successfully",
      data: applications,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve seller applications",
    });
  }
}; 
// Get Own Seller Profile
export const getMySellerProfile = async (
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

    const application = await SellerApplication.findOne({
      user: authReq.user.id,
      status: "APPROVED",
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Approved seller profile not found.",
      });
    }

    const user = await User.findById(authReq.user.id).select(
      "name email phone profileImage"
    );

    return res.status(200).json({
      success: true,
      message: "Seller profile retrieved successfully.",
      data: {
        application,
        user,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve seller profile.",
    });
  }
};


// Update Own Seller Profile
export const updateMySellerProfile = async (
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
      businessName,
      description,
      phone,
      address,
    } = req.body;

    if (
      typeof businessName !== "string" ||
      typeof description !== "string" ||
      typeof phone !== "string" ||
      typeof address !== "string" ||
      !businessName.trim() ||
      !description.trim() ||
      !phone.trim() ||
      !address.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All profile fields are required.",
      });
    }

    const application = await SellerApplication.findOne({
      user: authReq.user.id,
      status: "APPROVED",
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Approved seller profile not found.",
      });
    }

    application.businessName = businessName.trim();
    application.description = description.trim();
    application.phone = phone.trim();
    application.address = address.trim();

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Seller profile updated successfully.",
      data: application,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update seller profile.",
    });
  }
};
