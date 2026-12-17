import { Request, Response } from "express";
import Listing from "../listings/listing.model";

export const aiShoppingAssistant = async (
  req: Request,
  res: Response
) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Please provide a message.",
      });
    }

    const listings = await Listing.find({
      status: "APPROVED",
    })
      .populate("category", "name")
      .select("title description price condition images");

    return res.status(200).json({
      success: true,
      message: "AI Shopping Assistant is ready!",
      userMessage: message,
      suggestedProducts: listings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "AI Assistant failed.",
    });
  }
};