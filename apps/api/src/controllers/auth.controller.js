import bcrypt from "bcryptjs";
import prisma from "../config/database.js";
import { AppError } from "../middlewares/errorHandler.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  parseDuration,
} from "../services/jwt.service.js";
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} from "../validators/auth.validator.js";
import env from "../config/env.js";
import logger from "../utils/logger.js";

/**
 * POST /api/auth/register
 * Register a new user account.
 */
export const register = async (req, res) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    throw Object.assign(result.error, { name: "ZodError" });
  }

  const { email, password, name } = result.data;

  // Check if user already exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError("An account with this email already exists.", 409, "EMAIL_EXISTS");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user
  const user = await prisma.user.create({
    data: { email, password: hashedPassword, name },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store refresh token in DB
  const refreshExpiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRES_IN));
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: refreshExpiresAt,
    },
  });

  logger.info("User registered", { userId: user.id, email: user.email });

  res.status(201).json({
    success: true,
    data: {
      user,
      accessToken,
      refreshToken,
    },
  });
};

/**
 * POST /api/auth/login
 * Authenticate user and return tokens.
 */
export const login = async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    throw Object.assign(result.error, { name: "ZodError" });
  }

  const { email, password } = result.data;

  // Find user
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store refresh token
  const refreshExpiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRES_IN));
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: refreshExpiresAt,
    },
  });

  // Clean up expired tokens for this user
  await prisma.refreshToken.deleteMany({
    where: { userId: user.id, expiresAt: { lt: new Date() } },
  });

  logger.info("User logged in", { userId: user.id, email: user.email });

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    },
  });
};

/**
 * POST /api/auth/refresh
 * Exchange a valid refresh token for new access + refresh tokens.
 */
export const refreshTokens = async (req, res) => {
  const result = refreshTokenSchema.safeParse(req.body);
  if (!result.success) {
    throw Object.assign(result.error, { name: "ZodError" });
  }

  const { refreshToken } = result.data;

  // Verify the JWT signature
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw new AppError("Invalid or expired refresh token.", 401, "INVALID_REFRESH_TOKEN");
  }

  // Check if the token exists in DB (not revoked)
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
  });

  if (!storedToken || storedToken.expiresAt < new Date()) {
    // If token is in DB but expired, clean it up
    if (storedToken) {
      await prisma.refreshToken.delete({ where: { id: storedToken.id } });
    }
    throw new AppError("Refresh token has expired or been revoked.", 401, "REFRESH_TOKEN_EXPIRED");
  }

  // Get the user
  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, email: true, name: true, role: true },
  });

  if (!user) {
    throw new AppError("User not found.", 404, "USER_NOT_FOUND");
  }

  // Delete old refresh token (rotate)
  await prisma.refreshToken.delete({ where: { id: storedToken.id } });

  // Generate new tokens
  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  // Store new refresh token
  const refreshExpiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRES_IN));
  await prisma.refreshToken.create({
    data: {
      token: newRefreshToken,
      userId: user.id,
      expiresAt: refreshExpiresAt,
    },
  });

  res.json({
    success: true,
    data: {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    },
  });
};

/**
 * POST /api/auth/logout
 * Revoke the refresh token.
 */
export const logout = async (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
  }

  res.json({
    success: true,
    data: { message: "Logged out successfully." },
  });
};

/**
 * GET /api/auth/me
 * Get the current authenticated user's profile.
 * Requires authentication middleware.
 */
export const getMe = async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      progress: {
        select: {
          topicId: true,
          questionsAttempted: true,
          questionsCorrect: true,
          lastAttemptAt: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError("User not found.", 404, "USER_NOT_FOUND");
  }

  res.json({
    success: true,
    data: { user },
  });
};
