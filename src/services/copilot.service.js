import { CopilotClient } from "@microsoft/copilot-sdk";
import { env } from "../config/env.js";
import { UpstreamError } from "./openai.service.js";

// Copilot es un AGENTE: puede pedir permiso para correr comandos o tocar
// archivos. En una API eso se rechaza siempre (nunca approveAll): esta
// ruta es solo chat, no ejecucion en tu maquina.
const denyAll = async () => ({
  kind: "reject",
  feedback: "Esta API es solo de chat: no se permiten herramientas ni comandos."
});

export async function generateCopilot(messages, model) {
  const client = new CopilotClient();
  let session;
  try {
    session = await client.createSession({
      model: model || env.copilotModel,
      onPermissionRequest: denyAll
    });

    const prompt = messages
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n\n");

    const response = await session.sendAndWait({ prompt }, env.copilotTimeoutMs);
    const content = response?.data?.content || "";
    if (!content) throw new UpstreamError("Copilot devolvio una respuesta vacia");
    return { content };
  } catch (error) {
    if (error instanceof UpstreamError) throw error;
    throw new UpstreamError(
      "Copilot no respondio. Revisa acceso a Copilot, sesion autenticada y COPILOT_MODEL en .env"
    );
  } finally {
    await session?.disconnect?.().catch(() => {});
    await client.stop().catch(() => {});
  }
}
