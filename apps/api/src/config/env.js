import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

/**
 * Centralized environment configuration.
 * All environment variables should be accessed through this module
 * to ensure defaults are applied and validation happens in one place.
 */
const env = {
  /** Server port */
  PORT: Number(process.env.PORT) || 3001,

  /** Node environment */
  NODE_ENV: process.env.NODE_ENV || "development",

  /** Google Gemini API key for LLM integration */
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",

  /** Allowed CORS origins (comma-separated) */
  CORS_ORIGINS: process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",").map((s) => s.trim())
    : ["http://localhost:5173", "http://localhost:3000"],

  /** Rate limiting: max requests per window */
  RATE_LIMIT_MAX: Number(process.env.RATE_LIMIT_MAX) || 20,

  /** Rate limiting: window duration in minutes */
  RATE_LIMIT_WINDOW_MINUTES: Number(process.env.RATE_LIMIT_WINDOW_MINUTES) || 15,

  /** Database URL (PostgreSQL) */
  DATABASE_URL: process.env.DATABASE_URL || "",

  /** JWT access token secret */
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "default-access-secret-CHANGE-ME",

  /** JWT refresh token secret */
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "default-refresh-secret-CHANGE-ME",

  /** JWT access token expiry (e.g., "15m", "1h") */
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || "15m",

  /** JWT refresh token expiry (e.g., "7d", "30d") */
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",

  /** GitHub OAuth Client ID */
  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID || "",

  /** GitHub OAuth Client Secret */
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET || "",

  /** API URL (for OAuth callbacks) */
  API_URL: process.env.API_URL || "http://localhost:3001",

  /** Frontend URL (for OAuth redirects) */
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5174",
};

// ── Validation ────────────────────────────────────────────
const requiredVars = ["GEMINI_API_KEY", "DATABASE_URL", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"];
const missing = requiredVars.filter((key) => !env[key] || env[key].includes("CHANGE-ME"));

if (missing.length > 0 && env.NODE_ENV === "production") {
  throw new Error(
    `Missing required environment variables: ${missing.join(", ")}`
  );
}

if (missing.length > 0 && env.NODE_ENV !== "production") {
  console.warn(
    `⚠️  Warning: Missing environment variables: ${missing.join(", ")}. Some features may not work.`
  );
}

export default env;
