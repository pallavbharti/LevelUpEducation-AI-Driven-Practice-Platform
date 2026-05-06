import prisma from "../config/database.js";
import { AppError } from "../middlewares/errorHandler.js";

/**
 * Module/Topic data controller.
 * Now backed by PostgreSQL via Prisma instead of hardcoded in-memory data.
 */

/**
 * GET /api/modules
 * Query params: className (required), subject, language (optional)
 * Returns modules with their topics from the database.
 */
export const getModules = async (req, res) => {
  const { className, subject, language } = req.query;

  if (!className) {
    throw new AppError("className query parameter is required", 400, "MISSING_CLASS_NAME");
  }

  const where = { className: className.toLowerCase() };

  if (subject) {
    where.subject = subject.toLowerCase();
  }

  if (language) {
    where.language = language.toLowerCase();
  }

  const modules = await prisma.module.findMany({
    where,
    include: {
      topics: {
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, sortOrder: true },
      },
    },
    orderBy: { sortOrder: "asc" },
  });

  // Format response to match the expected frontend shape
  const formatted = modules.map((m) => ({
    id: m.id,
    module: m.name,
    topics: m.topics.map((t) => t.name),
    topicDetails: m.topics,
  }));

  res.json({
    success: true,
    data: { modules: formatted },
  });
};

/**
 * GET /api/modules/classes
 * Returns available class names from the database.
 */
export const getAvailableClasses = async (_req, res) => {
  const result = await prisma.module.findMany({
    select: { className: true },
    distinct: ["className"],
  });

  const classes = result.map((r) => r.className);

  res.json({
    success: true,
    data: { classes },
  });
};

/**
 * POST /api/modules (Admin only)
 * Create a new module with topics.
 */
export const createModule = async (req, res) => {
  const { name, className, subject, language, topics, sortOrder } = req.body;

  if (!name || !className || !subject) {
    throw new AppError("name, className, and subject are required", 400, "MISSING_FIELDS");
  }

  const module = await prisma.module.create({
    data: {
      name,
      className: className.toLowerCase(),
      subject: subject.toLowerCase(),
      language: language ? language.toLowerCase() : "",
      sortOrder: sortOrder || 0,
      topics: {
        create: (topics || []).map((topicName, index) => ({
          name: topicName,
          sortOrder: index,
        })),
      },
    },
    include: {
      topics: { orderBy: { sortOrder: "asc" } },
    },
  });

  res.status(201).json({
    success: true,
    data: { module },
  });
};

/**
 * PUT /api/modules/:id (Admin only)
 * Update a module.
 */
export const updateModule = async (req, res) => {
  const { id } = req.params;
  const { name, sortOrder } = req.body;

  const module = await prisma.module.update({
    where: { id },
    data: {
      ...(name && { name }),
      ...(sortOrder !== undefined && { sortOrder }),
    },
    include: {
      topics: { orderBy: { sortOrder: "asc" } },
    },
  });

  res.json({
    success: true,
    data: { module },
  });
};

/**
 * DELETE /api/modules/:id (Admin only)
 * Delete a module and all its topics (cascade).
 */
export const deleteModule = async (req, res) => {
  const { id } = req.params;

  await prisma.module.delete({ where: { id } });

  res.json({
    success: true,
    data: { message: "Module deleted successfully." },
  });
};

/**
 * POST /api/modules/:moduleId/topics (Admin only)
 * Add a topic to a module.
 */
export const addTopic = async (req, res) => {
  const { moduleId } = req.params;
  const { name, sortOrder } = req.body;

  if (!name) {
    throw new AppError("topic name is required", 400, "MISSING_TOPIC_NAME");
  }

  const topic = await prisma.topic.create({
    data: {
      name,
      moduleId,
      sortOrder: sortOrder || 0,
    },
  });

  res.status(201).json({
    success: true,
    data: { topic },
  });
};

/**
 * DELETE /api/modules/topics/:topicId (Admin only)
 * Delete a topic.
 */
export const deleteTopic = async (req, res) => {
  const { topicId } = req.params;

  await prisma.topic.delete({ where: { id: topicId } });

  res.json({
    success: true,
    data: { message: "Topic deleted successfully." },
  });
};
