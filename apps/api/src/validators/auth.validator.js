import { z } from "zod";

/**
 * Zod schemas for authentication endpoints.
 */

export const registerSchema = z.object({
  email: z
    .string({ required_error: "email is required" })
    .email("Invalid email format")
    .max(255, "Email must be under 255 characters"),

  password: z
    .string({ required_error: "password is required" })
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password must be under 128 characters"),

  name: z
    .string({ required_error: "name is required" })
    .min(1, "Name cannot be empty")
    .max(100, "Name must be under 100 characters"),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: "email is required" })
    .email("Invalid email format"),

  password: z
    .string({ required_error: "password is required" })
    .min(1, "Password cannot be empty"),
});

export const refreshTokenSchema = z.object({
  refreshToken: z
    .string({ required_error: "refreshToken is required" })
    .min(1, "Refresh token cannot be empty"),
});
