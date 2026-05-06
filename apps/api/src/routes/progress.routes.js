import { Router } from "express";
import {
  recordAttempt,
  getProgress,
  getTopicProgress,
} from "../controllers/progress.controller.js";
import { authenticate } from "../middlewares/auth.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = Router();

// All progress routes require authentication
router.use(authenticate);

/**
 * GET /api/progress
 * Get all progress for the authenticated user.
 */
router.get("/", asyncHandler(getProgress));

/**
 * GET /api/progress/:topicId
 * Get progress for a specific topic.
 */
router.get("/:topicId", asyncHandler(getTopicProgress));

/**
 * POST /api/progress
 * Record a question attempt.
 */
router.post("/", asyncHandler(recordAttempt));

export default router;
