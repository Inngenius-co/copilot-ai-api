import { Router } from "express";
import { copilotChat } from "../controllers/copilot.controller.js";

const router = Router();
router.post("/chat", copilotChat);
export default router;
