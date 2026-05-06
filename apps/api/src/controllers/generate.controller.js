import { generateQuestionSchema } from "../validators/generate.validator.js";
import { generateQuestions } from "../services/llm.service.js";
import { AppError } from "../middlewares/errorHandler.js";

/**
 * POST /api/generate
 * Generate educational questions using the LLM service.
 *
 * Request body is validated against the Zod schema before processing.
 */
export const handleGenerate = async (req, res) => {
  // Validate request body
  const result = generateQuestionSchema.safeParse(req.body);

  if (!result.success) {
    throw Object.assign(result.error, { name: "ZodError" });
  }

  const params = result.data;

  // Generate questions via LLM service
  const questions = await generateQuestions(params);

  res.json({
    success: true,
    data: {
      questions,
      meta: {
        topic: params.topic,
        module: params.module,
        difficulty: params.difficulty,
        count: questions.length,
        generatedAt: new Date().toISOString(),
      },
    },
  });
};
