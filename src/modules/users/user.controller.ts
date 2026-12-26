import { Request, Response } from "express";
import User from "./user.model.js";

// Get Own User Profile
export const getUserProfile = async (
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

    const user = await User.findById(authReq.user.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User profile retrieved successfully",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve user profile",
    });
  }
};

// Get All Users (Only Admin)
export const getAllUsers = async (
  req: Request,
  res: Response
) => {
  try {
    const { role, search } = req.query;

    const filter: any = {};

    // Filter by role
    if (role && role !== "ALL") {
      filter.role = role;
    }

    // Search by name or email
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
    });
  }
};

// Block or Unblock User (Only Admin)
export const toggleUserBlock = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Admin cannot be blocked",
      });
    }

    user.isBlocked = !user.isBlocked;

    await user.save();

    return res.status(200).json({
      success: true,
      message: user.isBlocked
        ? "User blocked successfully"
        : "User unblocked successfully",
      data: {
        _id: user._id,
        name: user.name,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update user status",
    });
  }
};

// Suspend or Reactivate Seller (Only Admin)
export const toggleSellerSuspension = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role !== "SELLER") {
      return res.status(400).json({
        success: false,
        message: "Only sellers can be suspended",
      });
    }

    user.isSuspended = !user.isSuspended;

    await user.save();

    return res.status(200).json({
      success: true,
      message: user.isSuspended
        ? "Seller suspended successfully"
        : "Seller reactivated successfully",
      data: {
        _id: user._id,
        name: user.name,
        isSuspended: user.isSuspended,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update seller status",
    });
  }
};

// Verify or Unverify User Account (Only Admin)
export const toggleUserVerification = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "ADMIN") {
      return res.status(400).json({
        success: false,
        message: "Admin account verification is not required",
      });
    }

    user.isVerified = !user.isVerified;

    await user.save();

    return res.status(200).json({
      success: true,
      message: user.isVerified
        ? "Account verified successfully"
        : "Account verification removed successfully",
      data: {
        _id: user._id,
        name: user.name,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update account verification",
    });
  }
};
// Update Own User Profile
export const updateUserProfile = async (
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

    const { name, phone, address, profileImage } = req.body;

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty.",
      });
    }

    if (
      [phone, address, profileImage].some(
        (value) =>
          value !== undefined && typeof value !== "string"
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile information.",
      });
    }

    const updates: {
      name?: string;
      phone?: string;
      address?: string;
      profileImage?: string;
    } = {};

    if (name !== undefined) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (address !== undefined) updates.address = address.trim();

    if (profileImage !== undefined) {
      updates.profileImage = profileImage.trim();
    }

    const user = await User.findByIdAndUpdate(
      authReq.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update profile.",
    });
  }
};
