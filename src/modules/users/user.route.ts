import { Router } from "express";
import { getUserProfile } from "./user.controller";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();

// Get Own User Profile
router.get("/me", verifyToken, getUserProfile);

export default router;