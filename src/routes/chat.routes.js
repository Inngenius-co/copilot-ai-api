import { Router } from "express";
import { chatCompletion, listModels } from "../controllers/chat.controller.js";

const router = Router();
router.get("/models", listModels);
router.post("/chat/completions", chatCompletion);
export default router;
