import prisma from "../config/database.js";

/**
 * Leaderboard controller.
 * Provides ranked user data based on real progress in the database.
 */

/**
 * GET /api/leaderboard
 * Returns all users ranked by total questions solved (correct answers),
 * computed from the user_progress table.
 *
 * Query params:
 *   - timeframe: 'all' | 'weekly' | 'monthly' (default: 'all')
 */
export const getLeaderboard = async (req, res) => {
  const { timeframe = "all" } = req.query;

  // Build date filter for weekly/monthly
  let dateFilter = undefined;
  if (timeframe === "weekly") {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    dateFilter = { gte: weekAgo };
  } else if (timeframe === "monthly") {
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    dateFilter = { gte: monthAgo };
  }

  // Fetch all users with their progress data
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      createdAt: true,
      progress: {
        where: dateFilter
          ? { lastAttemptAt: dateFilter }
          : undefined,
        select: {
          questionsAttempted: true,
          questionsCorrect: true,
          topic: {
            select: {
              module: {
                select: { subject: true },
              },
            },
          },
        },
      },
    },
  });

  // Aggregate stats per user
  const leaderboard = users
    .map((user) => {
      const totalAttempted = user.progress.reduce(
        (sum, p) => sum + p.questionsAttempted,
        0
      );
      const totalCorrect = user.progress.reduce(
        (sum, p) => sum + p.questionsCorrect,
        0
      );

      // XP = 10 per correct answer
      const xp = totalCorrect * 10;
      const level = Math.floor(xp / 100) + 1;

      // Find most practiced subject
      const subjectCounts = {};
      user.progress.forEach((p) => {
        const subj = p.topic?.module?.subject || "Mixed";
        subjectCounts[subj] = (subjectCounts[subj] || 0) + p.questionsAttempted;
      });
      const topSubject =
        Object.entries(subjectCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
        "Mixed";

      return {
        id: user.id,
        name: user.name,
        xp,
        level,
        solvedProblems: totalCorrect,
        totalAttempted,
        subject: topSubject.charAt(0).toUpperCase() + topSubject.slice(1),
        streak: 0, // streak is tracked client-side for now
      };
    })
    // Only include users who have actual progress (at least 1 correct answer)
    .filter((u) => u.solvedProblems > 0)
    .sort((a, b) => b.xp - a.xp)
    .map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));

  res.json({
    success: true,
    data: {
      leaderboard,
      totalParticipants: leaderboard.length,
    },
  });
};
