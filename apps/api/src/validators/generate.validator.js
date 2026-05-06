import { z } from "zod";

/**
 * Zod schema for the /api/generate request body.
 * Ensures all required fields are present and well-typed before
 * we make an expensive LLM API call.
 */
export const generateQuestionSchema = z.object({
  topic: z
    .string({ required_error: "topic is required" })
    .min(1, "topic cannot be empty")
    .max(200, "topic must be under 200 characters"),

  module: z
    .string({ required_error: "module is required" })
    .min(1, "module cannot be empty")
    .max(200, "module must be under 200 characters"),

  language: z
    .string()
    .max(50, "language must be under 50 characters")
    .optional()
    .default(""),

  difficulty: z.enum(["easy", "medium", "hard", "Easy", "Medium", "Hard"], {
    required_error: "difficulty is required",
    invalid_type_error:
      "difficulty must be one of: easy, medium, hard (case-insensitive)",
  }),

  className: z
    .string()
    .max(100, "className must be under 100 characters")
    .optional()
    .default(""),

  count: z
    .number()
    .int()
    .min(1, "count must be at least 1")
    .max(10, "count cannot exceed 10")
    .optional()
    .default(1),

  questionType: z
    .enum(["MCQ", "Comprehension", "Integer", "Mixed"])
    .optional()
    .default("Mixed"),
});
