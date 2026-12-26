import { Request, Response } from "express";
import SellerApplication from "./sellerApplication.model.js";
import User from "../users/user.model.js";

// Create Seller Application
export const createSellerApplication = async (req: Request, res: Response) => {
  try {
    const authReq = req as Request & { user?: { id: string; role: string } };
    if (!authReq.user) return res.status(401).json({ success: false, message: "Please login first." });
    const { businessName, phone, address, description } = req.body;
    if (!req.file) return res.status(400).json({ success: false, message: "NID or document image is required." });
    const existingApplication = await SellerApplication.findOne({ user: authReq.user.id, status: "PENDING" });
    if (existingApplication) return res.status(400).json({ success: false, message: "You already have a pending application" });
    const apiKey = process.env.IMGBB_API_KEY;
    if (!apiKey) return res.status(500).json({ success: false, message: "Document upload is not configured." });
    const form = new FormData();
    form.append("image", new Blob([new Uint8Array(req.file.buffer)], { type: req.file.mimetype }), req.file.originalname);
    const uploadResponse = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, { method: "POST", body: form });
    const uploadResult = await uploadResponse.json() as { success?: boolean; data?: { display_url?: string }; error?: { message?: string } };
    if (!uploadResponse.ok || !uploadResult.success || !uploadResult.data?.display_url) throw new Error(uploadResult.error?.message || "Document upload failed.");
    const application = await SellerApplication.create({ user: authReq.user.id, businessName, phone, address, description, nidOrDocument: uploadResult.data.display_url });
    return res.status(201).json({ success: true, message: "Seller application submitted successfully", data: application });
  } catch (error) {
    return res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Failed to submit seller application" });
  }
};

// Approve Seller Application
export const approveSellerApplication = async (req: Request, res: Response) => {
  try {
    const authReq = req as Request & { user?: { id: string } };
    const application = await SellerApplication.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: "Seller application not found" });
    if (application.status !== "PENDING") return res.status(400).json({ success: false, message: "This application has already been processed" });
    await User.findByIdAndUpdate(application.user, { role: "SELLER" });
    application.status = "APPROVED";
    application.reviewedBy = authReq.user?.id as any;
    application.reviewedAt = new Date();
    await application.save();
    return res.status(200).json({ success: true, message: "Seller application approved successfully", data: application });
  } catch { return res.status(500).json({ success: false, message: "Failed to approve seller application" }); }
};

// Reject Seller Application
export const rejectSellerApplication = async (req: Request, res: Response) => {
  try {
    const authReq = req as Request & { user?: { id: string } };
    const application = await SellerApplication.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: "Seller application not found" });
    if (application.status !== "PENDING") return res.status(400).json({ success: false, message: "This application has already been processed" });
    application.status = "REJECTED";
    application.rejectionReason = req.body.rejectionReason || "Application rejected";
    application.reviewedBy = authReq.user?.id as any;
    application.reviewedAt = new Date();
    await application.save();
    return res.status(200).json({ success: true, message: "Seller application rejected successfully", data: application });
  } catch { return res.status(500).json({ success: false, message: "Failed to reject seller application" }); }
};
// Get latest application for the logged-in applicant
export const getMySellerApplication = async (req: Request, res: Response) => {
  try {
    const authReq = req as Request & { user?: { id: string } };
    if (!authReq.user) return res.status(401).json({ success: false, message: "Please login first." });
    const application = await SellerApplication.findOne({ user: authReq.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: application });
  } catch { return res.status(500).json({ success: false, message: "Failed to retrieve application status." }); }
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
