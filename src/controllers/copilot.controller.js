import { generateCopilot } from "../services/copilot.service.js";

export async function copilotChat(req, res, next) {
  try {
    const { message } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Debes proporcionar un mensaje valido." });
    }
    const { content } = await generateCopilot([{ role: "user", content: message }]);
    res.json({ provider: "github-copilot", response: content });
  } catch (error) {
    next(error);
  }
}
