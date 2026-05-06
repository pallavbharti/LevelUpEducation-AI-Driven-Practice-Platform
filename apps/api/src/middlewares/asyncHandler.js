/**
 * Wraps an async Express route handler to automatically catch
 * rejected promises and forward them to Express error handling.
 *
 * Usage:
 *   router.get("/path", asyncHandler(async (req, res) => { ... }));
 *
 * This eliminates the need for try/catch in every controller.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
