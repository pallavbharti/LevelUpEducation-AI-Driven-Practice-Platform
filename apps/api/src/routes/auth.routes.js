import { Router } from "express";
import {
  register,
  login,
  refreshTokens,
  logout,
  getMe,
} from "../controllers/auth.controller.js";
import {
  githubAuth,
  githubCallback,
} from "../controllers/oauth.controller.js";
import { authenticate } from "../middlewares/auth.js";
import asyncHandler from "../middlewares/asyncHandler.js";

const router = Router();

/**
 * POST /api/auth/register
 * Create a new user account.
 */
router.post("/register", asyncHandler(register));

/**
 * POST /api/auth/login
 * Authenticate and receive tokens.
 */
router.post("/login", asyncHandler(login));

/**
 * POST /api/auth/refresh
 * Exchange refresh token for new token pair.
 */
router.post("/refresh", asyncHandler(refreshTokens));

/**
 * POST /api/auth/logout
 * Revoke refresh token.
 */
router.post("/logout", asyncHandler(logout));

/**
 * GET /api/auth/me
 * Get current user profile (protected).
 */
router.get("/me", authenticate, asyncHandler(getMe));

/**
 * GET /api/auth/github
 * Initiate GitHub OAuth flow.
 */
router.get("/github", asyncHandler(githubAuth));

/**
 * GET /api/auth/github/callback
 * Handle GitHub OAuth callback.
 */
router.get("/github/callback", asyncHandler(githubCallback));

export default router;
