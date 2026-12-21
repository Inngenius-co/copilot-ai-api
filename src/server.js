import express from "express";
import cors from "cors";
import { timingSafeEqual } from "node:crypto";
import chatRoutes from "./routes/chat.routes.js";
import copilotRoutes from "./routes/copilot.routes.js";
import { env } from "./config/env.js";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

if (env.corsOrigin) {
  app.use(cors({ origin: env.corsOrigin.split(",").map((s) => s.trim()) }));
}

function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const a = Buffer.from(token);
  const b = Buffer.from(env.apiKey);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return res.status(401).json({
      error: { message: "API key invalida.", type: "authentication_error" }
    });
  }
  next();
}

// Limite simple en memoria: 60 peticiones/min por IP.
const hits = new Map();
function rateLimit(req, res, next) {
  const now = Date.now();
  const recent = (hits.get(req.ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 60) {
    return res.status(429).json({ error: { message: "Demasiadas peticiones.", type: "rate_limit_error" } });
  }
  recent.push(now);
  hits.set(req.ip, recent);
  next();
}

app.get("/health", (req, res) => {
  res.json({ status: "ok", name: "Copilot AI API", version: "1.0.0" });
});

app.use("/v1", authenticate, rateLimit, chatRoutes);
app.use("/api/copilot", authenticate, rateLimit, copilotRoutes);

app.use((error, req, res, next) => {
  console.error(error.message);
  res.status(error.status || 500).json({
    error: {
      message: error.status ? error.message : "Error interno del servidor.",
      type: "server_error"
    }
  });
});

app.listen(env.port, env.host, () => {
  console.log(`Copilot AI API en http://${env.host}:${env.port}`);
});
