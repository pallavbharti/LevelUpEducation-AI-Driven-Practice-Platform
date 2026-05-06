import express from "express";
import cors from "cors";

import env from "./config/env.js";
import logger from "./utils/logger.js";
import errorHandler from "./middlewares/errorHandler.js";

// ── Route imports ─────────────────────────────────────────
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import moduleRoutes from "./routes/module.routes.js";
import generateRoutes from "./routes/generate.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";

// ── App initialization ───────────────────────────────────
const app = express();

// ── Global middleware ────────────────────────────────────
app.use(
  cors({
    origin: env.CORS_ORIGINS,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "1mb" }));

// ── Request logging (development) ────────────────────────
if (env.NODE_ENV === "development") {
  app.use((req, _res, next) => {
    logger.debug(`${req.method} ${req.path}`, {
      query: req.query,
      ip: req.ip,
    });
    next();
  });
}

// ── Routes ───────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "LevelUpEducation API is running",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      auth: "/api/auth",
      modules: "/api/modules",
      generate: "/api/generate",
      progress: "/api/progress",
      leaderboard: "/api/leaderboard",
    },
  });
});
app.use("/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/generate", generateRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/leaderboard", leaderboardRoutes);

// ── 404 handler ──────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "The requested endpoint does not exist",
    },
  });
});

// ── Global error handler (must be last) ──────────────────
app.use(errorHandler);

// ── Start server ─────────────────────────────────────────
app.listen(env.PORT, () => {
  logger.info(`🚀 LevelUpEducation API running on http://localhost:${env.PORT}`, {
    environment: env.NODE_ENV,
  });
});