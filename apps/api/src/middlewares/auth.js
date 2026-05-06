import { verifyAccessToken } from "../services/jwt.service.js";
import { AppError } from "./errorHandler.js";

/**
 * Authentication middleware.
 * Extracts the JWT from the Authorization header and attaches the
 * decoded user payload to `req.user`.
 *
 * Usage:
 *   router.get("/protected", authenticate, asyncHandler(controller));
 */
export const authenticate = (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Authentication required. Please provide a valid token.", 401, "AUTH_REQUIRED");
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // { userId, email, role }
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new AppError("Token has expired. Please refresh your token.", 401, "TOKEN_EXPIRED");
    }
    throw new AppError("Invalid authentication token.", 401, "INVALID_TOKEN");
  }
};

/**
 * Authorization middleware factory.
 * Restricts access to users with specific roles.
 *
 * Usage:
 *   router.post("/admin-only", authenticate, authorize("ADMIN"), asyncHandler(controller));
 *
 * @param {...string} roles - Allowed roles
 */
export const authorize = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      throw new AppError("Authentication required.", 401, "AUTH_REQUIRED");
    }

    if (!roles.includes(req.user.role)) {
      throw new AppError(
        `Access denied. Required role(s): ${roles.join(", ")}`,
        403,
        "FORBIDDEN"
      );
    }

    next();
  };
};
