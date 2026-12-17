import { Router } from "express";

import {
  getAllCategories,
  createCategory,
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

export default router;