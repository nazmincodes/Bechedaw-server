
import { Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";
import Listing from "../listings/listing.model.js";

export const aiShoppingAssistant = async (
  req: Request,
  res: Response
) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid message.",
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

Customer message: ${message}

Available approved products:
${JSON.stringify(listings)}

Instructions:
1. Recommend only products that match the customer's request.
2. Never invent products, prices, or availability.
3. Recommend a maximum of 5 products.
4. If no product matches, clearly say no matching product was found.
5. Use exact product prices from the database.
6. All prices must be shown in BDT.
7. Answer in the same language as the customer.
8. Do not recommend products outside the provided list.
9. Be helpful and concise.

Return your answer as JSON:
{
  "answer": "Your response to the customer",
  "recommendedProductIds": ["product_id_1", "product_id_2"]
}

If nothing matches, return an empty recommendedProductIds array.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const responseText = response.text || "";

    let aiResult = {
      answer: responseText,
      recommendedProductIds: [] as string[],
    };

    try {
      const cleanedResponse = responseText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      aiResult = JSON.parse(cleanedResponse);
    } catch {
      aiResult.answer = responseText;
    }

    const suggestedProducts = listings.filter((listing) =>
      aiResult.recommendedProductIds.includes(
        listing._id.toString()
      )
    );

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully.",
      aiResponse: aiResult.answer,
      suggestedProducts,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
