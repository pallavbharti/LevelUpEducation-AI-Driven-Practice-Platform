import { Router } from "express";
import { checkHealth } from "../controllers/health.controller.js";

const router = Router();

/**
 * GET /health
 * Simple health check endpoint.
 */
router.get("/", checkHealth);

export default router;
