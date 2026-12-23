import { Router } from "express";

import { getAdminAnalytics } from "./analytics.controller.js";

import { verifyToken } from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/role.middleware.js";

const router = Router();

router.get(
  "/",
  verifyToken,
  verifyRole("ADMIN"),
  getAdminAnalytics
);

export default router;