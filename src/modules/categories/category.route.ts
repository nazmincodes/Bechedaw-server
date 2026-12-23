import { Router } from "express";

import {
  getAllCategories,
  getAllCategoriesForAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./category.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();

router.get("/", getAllCategories);

router.get(
  "/admin/all",
  verifyToken,
  verifyRole("ADMIN"),
  getAllCategoriesForAdmin
);

router.post(
  "/",
  verifyToken,
  verifyRole("ADMIN"),
  createCategory
);

router.patch(
  "/:id",
  verifyToken,
  verifyRole("ADMIN"),
  updateCategory
);

router.delete(
  "/:id",
  verifyToken,
  verifyRole("ADMIN"),
  deleteCategory
);

export default router;
