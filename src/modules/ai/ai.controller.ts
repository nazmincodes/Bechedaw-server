import { Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";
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

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is missing.",
      });
    }

    const listings = await Listing.find({
      status: "APPROVED",
    })
      .populate("category", "name")
      .select("title description price condition images");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const prompt = `
      You are Bechedaw's AI Shopping Assistant.

      Help customers find suitable products from this marketplace.

      Only recommend products from the following product list.
      Never invent products, prices, or availability.

      If no product matches the customer's request,
      politely explain that.

      Answer in the same language as the customer.

      All product prices are in Bangladeshi Taka (BDT).

      Never convert prices into another currency.
      Always show prices with BDT.

      Use the exact product price from the database.

      Available Products:
      ${JSON.stringify(listings)}

      Customer Message:
      ${message}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully.",
      aiResponse: response.text,
      suggestedProducts: listings,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};