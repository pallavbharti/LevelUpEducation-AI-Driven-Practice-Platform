import { GoogleGenerativeAI } from "@google/generative-ai";
import env from "../config/env.js";
import logger from "../utils/logger.js";
import { AppError } from "../middlewares/errorHandler.js";

/**
 * Simple, working LLM Service for question generation
 */

let genAI = null;

/**
 * Initialize Gemini client
 */
function getClient() {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(
      "Gemini API key is not configured. Set GEMINI_API_KEY in your .env file.",
      503,
      "LLM_NOT_CONFIGURED"
    );
  }

  if (!genAI) {
    genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    logger.info("Gemini client initialized");
  }

  return genAI;
}

/**
 * Generate educational questions using Gemini AI
 */
export async function generateQuestions(params) {
  const client = getClient();
  
  const { topic, module, language, difficulty, count, questionType } = params;

  // Build a simple, clear prompt
  const languageInfo = language ? ` in ${language}` : "";
  const prompt = `Generate ${count} ${difficulty} difficulty ${module} questions about "${topic}"${languageInfo}.

For each question, provide:
1. A clear question
2. The correct answer
3. Step-by-step explanation (3-5 steps)
${questionType === "MCQ" ? "4. Four multiple choice options (A, B, C, D)" : ""}

Return ONLY a JSON array with this exact format:
[
  {
    "question": "question text here",
    "answer": "answer here",
    "steps": ["step 1", "step 2", "step 3"],
    "difficulty": "${difficulty}",
    "tags": ["${topic}", "${module}"]${questionType === "MCQ" ? ',\n    "options": ["option A", "option B", "option C", "option D"]' : ""}
  }
]

Generate ${count} questions now. Return ONLY the JSON array, no other text.`;

  logger.info("Generating questions", {
    topic,
    module,
    difficulty,
    count,
  });

  try {
    // Use gemini-1.5-flash-8b - fast and efficient model
    const model = client.getGenerativeModel({ model: "gemini-3-flash-preview" });
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    if (!text) {
      throw new AppError("AI returned empty response", 502, "LLM_EMPTY_RESPONSE");
    }

    // Clean up the response
    let cleaned = text.trim();
    
    // Remove markdown code fences if present
    cleaned = cleaned.replace(/```json\s*/gi, "");
    cleaned = cleaned.replace(/```\s*/g, "");
    cleaned = cleaned.trim();

    // Parse JSON
    let questions;
    try {
      questions = JSON.parse(cleaned);
    } catch (parseErr) {
      logger.error("Failed to parse JSON", {
        error: parseErr.message,
        text: cleaned.substring(0, 200),
      });
      throw new AppError(
        "AI returned invalid format. Please try again.",
        502,
        "LLM_INVALID_JSON"
      );
    }

    // Ensure array
    if (!Array.isArray(questions)) {
      questions = [questions];
    }

    // Validate and normalize
    questions = questions.map((q, i) => ({
      question: q.question || `Question ${i + 1}`,
      answer: q.answer || "",
      steps: Array.isArray(q.steps) ? q.steps : ["No steps provided"],
      difficulty: difficulty,
      tags: Array.isArray(q.tags) ? q.tags : [topic, module],
      ...(q.options && Array.isArray(q.options) ? { options: q.options } : {}),
    }));

    logger.info("Questions generated successfully", { count: questions.length });

    return questions;
  } catch (err) {
    // If it's already an AppError, re-throw it
    if (err.isOperational) {
      throw err;
    }

    // Log the actual error
    logger.error("Gemini API error", {
      error: err.message,
      stack: err.stack,
      status: err.status,
    });

    // Handle rate limiting specifically
    if (err.status === 429) {
      throw new AppError(
        "API quota exceeded. Please wait a few minutes or upgrade your API plan.",
        429,
        "LLM_RATE_LIMIT"
      );
    }

    throw new AppError(
      "Failed to generate questions. The AI service may be temporarily unavailable.",
      502,
      "LLM_SERVICE_ERROR"
    );
  }
}
