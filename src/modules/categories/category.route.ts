import { Router } from "express";

import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./category.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

router.get("/", getAllCategories);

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
