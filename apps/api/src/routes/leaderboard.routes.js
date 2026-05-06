import { Router } from "express";
import { getLeaderboard } from "../controllers/leaderboard.controller.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = Router();

/**
 * GET /api/leaderboard
 * Public endpoint — returns ranked users based on progress.
 * Query: ?timeframe=all|weekly|monthly
 */
router.get("/", asyncHandler(getLeaderboard));

export default router;
