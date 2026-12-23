import { Router } from "express";
import { aiShoppingAssistant } from "./ai.controller.js";

const router = Router();

router.post("/chat", aiShoppingAssistant);

export default router;