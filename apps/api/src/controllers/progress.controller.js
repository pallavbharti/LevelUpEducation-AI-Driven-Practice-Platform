import prisma from "../config/database.js";
import { AppError } from "../middlewares/errorHandler.js";

/**
 * User progress tracking controller.
 * Allows authenticated users to track and retrieve their learning progress.
 */

/**
 * POST /api/progress
 * Record a question attempt for the authenticated user.
 */
export const recordAttempt = async (req, res) => {
  const { topicId, correct } = req.body;
  const userId = req.user.userId;

  if (!topicId) {
    throw new AppError("topicId is required", 400, "MISSING_TOPIC_ID");
  }

  // Verify topic exists
  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) {
    throw new AppError("Topic not found", 404, "TOPIC_NOT_FOUND");
  }

  // Upsert progress
  const progress = await prisma.userProgress.upsert({
    where: {
      userId_topicId: { userId, topicId },
    },
    create: {
      userId,
      topicId,
      questionsAttempted: 1,
      questionsCorrect: correct ? 1 : 0,
      lastAttemptAt: new Date(),
    },
    update: {
      questionsAttempted: { increment: 1 },
      questionsCorrect: correct ? { increment: 1 } : undefined,
      lastAttemptAt: new Date(),
    },
  });

  res.json({
    success: true,
    data: { progress },
  });
};

/**
 * GET /api/progress
 * Get all progress records for the authenticated user.
 */
export const getProgress = async (req, res) => {
  const userId = req.user.userId;

  const progress = await prisma.userProgress.findMany({
    where: { userId },
    include: {
      topic: {
        select: {
          id: true,
          name: true,
          module: {
            select: { id: true, name: true, className: true, subject: true },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  // Calculate summary stats
  const totalAttempted = progress.reduce((sum, p) => sum + p.questionsAttempted, 0);
  const totalCorrect = progress.reduce((sum, p) => sum + p.questionsCorrect, 0);

  res.json({
    success: true,
    data: {
      progress,
      summary: {
        totalTopics: progress.length,
        totalAttempted,
        totalCorrect,
        accuracy: totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0,
      },
    },
  });
};

/**
 * GET /api/progress/:topicId
 * Get progress for a specific topic.
 */
export const getTopicProgress = async (req, res) => {
  const userId = req.user.userId;
  const { topicId } = req.params;

  const progress = await prisma.userProgress.findUnique({
    where: {
      userId_topicId: { userId, topicId },
    },
  });

  res.json({
    success: true,
    data: {
      progress: progress || {
        questionsAttempted: 0,
        questionsCorrect: 0,
        lastAttemptAt: null,
      },
    },
  });
};
