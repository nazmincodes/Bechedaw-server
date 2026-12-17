import { Request, Response } from "express";
import Category from "./category.model";

// Get All Categories
export const getAllCategories = async (
  req: Request,
  res: Response
) => {
  try {
    const categories = await Category.find({ isActive: true });

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve categories",
    });
  }
};

// Create Category
export const createCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, slug, description, image } = req.body;

    const category = await Category.create({
      name,
      slug,
      description,
      image,
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create category",
    });
  }
};