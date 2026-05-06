/**
 * Health check controller.
 * Simple endpoint to verify the API is running.
 */
export const checkHealth = (_req, res) => {
  res.json({
    success: true,
    data: {
      ok: true,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
};
