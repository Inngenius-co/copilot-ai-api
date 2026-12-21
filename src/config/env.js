import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || "127.0.0.1",
  apiKey: process.env.API_KEY,
  // Acepta DEEPSEEK_API_KEY como alias para no duplicar la llave.
  providerApiKey: process.env.OPENAI_API_KEY || process.env.DEEPSEEK_API_KEY,
  providerBaseUrl: process.env.OPENAI_BASE_URL || "https://api.deepseek.com",
  providerModel: process.env.OPENAI_MODEL || "deepseek-flash",
  copilotModel: process.env.COPILOT_MODEL || "gpt-5.4",
  copilotTimeoutMs: Number(process.env.COPILOT_TIMEOUT_MS || 120000),
  corsOrigin: process.env.CORS_ORIGIN || ""
};

if (!env.apiKey) {
  throw new Error("Falta configurar API_KEY en .env");
}
