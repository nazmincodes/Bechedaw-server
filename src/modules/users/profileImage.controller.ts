import { Request, Response } from "express";
import User from "./user.model.js";

export const uploadProfileImage = async (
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

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image.",
            });
        }

        const apiKey = process.env.IMGBB_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                success: false,
                message: "Image upload configuration is missing.",
            });
        }

        const formData = new FormData();

        const imageBlob = new Blob(
            [new Uint8Array(req.file.buffer)],
            { type: req.file.mimetype }
        );

        formData.append("image", imageBlob, req.file.originalname);

        const uploadResponse = await fetch(
            `https://api.imgbb.com/1/upload?key=${apiKey}`,
            {
                method: "POST",
                body: formData,
            }
        );

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.success) {
            return res.status(502).json({
                success: false,
                message: "Image upload failed. Please try again.",
            });
        }

        const imageUrl = uploadResult.data.display_url;

        const user = await User.findByIdAndUpdate(
            authReq.user.id,
            { $set: { profileImage: imageUrl } },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile image uploaded successfully.",
            data: {
                profileImage: user.profileImage,
            },
        });
    } catch (error) {
        console.error("PROFILE IMAGE UPLOAD ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to upload profile image.",
        });
    }
};