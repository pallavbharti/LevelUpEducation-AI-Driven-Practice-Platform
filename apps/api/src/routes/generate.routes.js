import { Router } from "express";
import rateLimit from "express-rate-limit";
import { handleGenerate } from "../controllers/generate.controller.js";
import asyncHandler from "../middlewares/asyncHandler.js";
import env from "../config/env.js";

const router = Router();

/**
 * Rate limiter for the AI generation endpoint.
 * This is an expensive operation (LLM API call) so we limit it aggressively.
 */
const generateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMIT_EXCEEDED",
      message: `Too many requests. Please try again in ${env.RATE_LIMIT_WINDOW_MINUTES} minutes.`,
    },
  },
});

/**
 * POST /api/generate
 * Generate educational questions via AI.
 * Rate-limited to prevent abuse of the expensive LLM endpoint.
 */
router.post("/", generateLimiter, asyncHandler(handleGenerate));

export default router;
