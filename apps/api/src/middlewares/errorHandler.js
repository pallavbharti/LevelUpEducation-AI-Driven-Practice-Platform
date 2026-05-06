import logger from "../utils/logger.js";

/**
 * Custom application error class.
 * Use this to throw errors with a specific HTTP status code and error code.
 */
export class AppError extends Error {
  /**
   * @param {string} message - Human-readable error message
   * @param {number} statusCode - HTTP status code (default: 500)
   * @param {string} code - Machine-readable error code (default: "INTERNAL_ERROR")
   */
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true; // Distinguishes expected errors from programming bugs
  }
}

/**
 * Global Express error-handling middleware.
 * Catches all errors and returns a standardized JSON response.
 *
 * Must be registered AFTER all routes:
 *   app.use(errorHandler);
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let code = err.code || "INTERNAL_ERROR";
  let message = err.message || "An unexpected error occurred";

  // Handle Zod validation errors (Zod v4 uses .issues)
  if (err.name === "ZodError") {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    const issues = err.issues || err.errors || [];
    message = issues
      .map((e) => `${e.path.join(".")}: ${e.message}`)
      .join("; ");
  }

  // Handle JSON parse errors
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    code = "INVALID_JSON";
    message = "Request body contains invalid JSON";
  }

  // Log error details (full stack for 5xx, summary for 4xx)
  if (statusCode >= 500) {
    logger.error(`${code}: ${message}`, {
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
  } else {
    logger.warn(`${code}: ${message}`, {
      path: req.path,
      method: req.method,
    });
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
};

export default errorHandler;
