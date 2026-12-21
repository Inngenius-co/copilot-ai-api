import OpenAI from "openai";
import { env } from "../config/env.js";

export class UpstreamError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

// Cliente perezoso: si se crea al importar sin llave, el SDK truena al
// arrancar y tumba tambien la ruta de Copilot. Asi cada ruta falla sola.
let client;
function getClient() {
  if (!env.providerApiKey) {
    throw new UpstreamError(
      "Falta la llave del proveedor: configura OPENAI_API_KEY (o DEEPSEEK_API_KEY) en .env",
      503
    );
  }
  client ??= new OpenAI({ apiKey: env.providerApiKey, baseURL: env.providerBaseUrl });
  return client;
}

export async function generateCompat(messages, model, options = {}) {
  const completion = await getClient().chat.completions.create({
    model: model || env.providerModel,
    messages,
    ...(typeof options.temperature === "number" ? { temperature: options.temperature } : {}),
    ...(typeof options.max_tokens === "number" ? { max_tokens: options.max_tokens } : {})
  }).catch((error) => {
    throw new UpstreamError(`El proveedor rechazo la solicitud (${error.status || "sin conexion"})`);
  });

  const content = completion.choices[0]?.message?.content || "";
  if (!content) throw new UpstreamError("El proveedor devolvio una respuesta vacia");
  return { content, usage: completion.usage };
}
