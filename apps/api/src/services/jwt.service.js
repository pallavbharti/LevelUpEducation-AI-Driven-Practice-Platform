import jwt from "jsonwebtoken";
import env from "../config/env.js";
import logger from "../utils/logger.js";

/**
 * JWT Service — handles token generation and verification.
 * Supports access tokens (short-lived) and refresh tokens (long-lived).
 */

/**
 * Generate an access token for a user.
 * @param {{ id: string, email: string, role: string }} user
 * @returns {string} Signed JWT access token
 */
export function generateAccessToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );
}

/**
 * Generate a refresh token for a user.
 * @param {{ id: string }} user
 * @returns {string} Signed JWT refresh token
 */
export function generateRefreshToken(user) {
  return jwt.sign(
    { userId: user.id },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );
}

/**
 * Verify and decode an access token.
 * @param {string} token
 * @returns {{ userId: string, email: string, role: string }} Decoded payload
 * @throws {Error} If token is invalid or expired
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

/**
 * Verify and decode a refresh token.
 * @param {string} token
 * @returns {{ userId: string }} Decoded payload
 * @throws {Error} If token is invalid or expired
 */
export function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

/**
 * Parse the expiry duration string (e.g., "7d", "15m") into milliseconds.
 * @param {string} duration
 * @returns {number} Milliseconds
 */
export function parseDuration(duration) {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000; // default 7 days

  const value = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case "s": return value * 1000;
    case "m": return value * 60 * 1000;
    case "h": return value * 60 * 60 * 1000;
    case "d": return value * 24 * 60 * 60 * 1000;
    default: return 7 * 24 * 60 * 60 * 1000;
  }
}
