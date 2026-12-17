import { Router } from "express";

import { getAdminAnalytics } from "./analytics.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import { verifyRole } from "../../middlewares/role.middleware";

const router = Router();

router.get(
  "/",
  verifyToken,
  verifyRole("ADMIN"),
  getAdminAnalytics
);

export default router;