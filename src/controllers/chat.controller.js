import { generateCompat } from "../services/openai.service.js";
import { generateCopilot } from "../services/copilot.service.js";
import { env } from "../config/env.js";

const VALID_ROLES = ["system", "developer", "user", "assistant"];

function badRequest(res, message) {
  return res.status(400).json({ error: { message, type: "invalid_request_error" } });
}

export function listModels(req, res) {
  const data = [
    { id: `compat/${env.providerModel}`, object: "model", owned_by: "inngenius" },
    { id: `copilot/${env.copilotModel}`, object: "model", owned_by: "github-copilot" }
  ];
  res.json({ object: "list", data });
}

export async function chatCompletion(req, res, next) {
  try {
    const { messages, model, stream, temperature, max_tokens } = req.body ?? {};

    if (stream === true) return badRequest(res, "Streaming todavia no esta implementado.");
    if (!Array.isArray(messages) || messages.length === 0) {
      return badRequest(res, "Debes proporcionar messages.");
    }
    for (const m of messages) {
      if (!m || !VALID_ROLES.includes(m.role) || typeof m.content !== "string") {
        return badRequest(res, "Mensaje o rol no valido.");
      }
    }

    const requested = typeof model === "string" && model ? model : `compat/${env.providerModel}`;
    let result, responseModel;

    if (requested.startsWith("copilot/")) {
      const copilotModel = requested.slice("copilot/".length) || env.copilotModel;
      result = await generateCopilot(messages, copilotModel);
      responseModel = requested;
    } else {
      // compat/, openai/ y deepseek/ apuntan al proveedor configurado en .env
      const selected = requested.replace(/^(compat|openai|deepseek)\//, "");
      result = await generateCompat(messages, selected, { temperature, max_tokens });
      responseModel = selected;
    }

    res.json({
      id: `chatcmpl-${Date.now()}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: responseModel,
      choices: [{
        index: 0,
        message: { role: "assistant", content: result.content },
        finish_reason: "stop"
      }],
      ...(result.usage ? { usage: result.usage } : {})
    });
  } catch (error) {
    next(error);
  }
}
