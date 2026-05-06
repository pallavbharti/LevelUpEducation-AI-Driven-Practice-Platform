import { Router } from "express";
import {
  getModules,
  getAvailableClasses,
  createModule,
  updateModule,
  deleteModule,
  addTopic,
  deleteTopic,
} from "../controllers/module.controller.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = Router();

// ── Public routes ────────────────────────────────────────────

/**
 * GET /api/modules
 * Query params: className (required), subject, language
 */
router.get("/", asyncHandler(getModules));

/**
 * GET /api/modules/classes
 * Returns list of available class names
 */
router.get("/classes", asyncHandler(getAvailableClasses));

// ── Admin routes ─────────────────────────────────────────────

/**
 * POST /api/modules
 * Create a new module (Admin only).
 */
router.post("/", authenticate, authorize("ADMIN"), asyncHandler(createModule));

/**
 * PUT /api/modules/:id
 * Update a module (Admin only).
 */
router.put("/:id", authenticate, authorize("ADMIN"), asyncHandler(updateModule));

/**
 * DELETE /api/modules/:id
 * Delete a module (Admin only).
 */
router.delete("/:id", authenticate, authorize("ADMIN"), asyncHandler(deleteModule));

/**
 * POST /api/modules/:moduleId/topics
 * Add a topic to a module (Admin only).
 */
router.post("/:moduleId/topics", authenticate, authorize("ADMIN"), asyncHandler(addTopic));

/**
 * DELETE /api/modules/topics/:topicId
 * Delete a topic (Admin only).
 */
router.delete("/topics/:topicId", authenticate, authorize("ADMIN"), asyncHandler(deleteTopic));

export default router;
