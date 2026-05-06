import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

/**
 * Database seed script.
 * Populates the database with initial modules, topics, and an admin user.
 *
 * Run: node prisma/seed.js
 */

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes("sslmode=require")
    ? { rejectUnauthorized: false }
    : undefined,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...\n");

  // ── Create admin user ──────────────────────────────────
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@studyy.com" },
    update: {},
    create: {
      email: "admin@studyy.com",
      password: adminPassword,
      name: "Admin",
      role: "ADMIN",
    },
  });
  console.log(`✅ Admin user: ${admin.email} (password: admin123)`);

  // ── Create test student ────────────────────────────────
  const studentPassword = await bcrypt.hash("student123", 12);
  const student = await prisma.user.upsert({
    where: { email: "student@studyy.com" },
    update: {},
    create: {
      email: "student@studyy.com",
      password: studentPassword,
      name: "Test Student",
      role: "STUDENT",
    },
  });
  console.log(`✅ Student user: ${student.email} (password: student123)`);

  // ── Seed modules and topics (matching frontend content.ts) ────
  const seedData = [
    // Maths topics
    {
      name: "GCD & LCM",
      className: "general",
      subject: "maths",
      language: "",
      sortOrder: 0,
      topics: [
        { name: "GCD & LCM", id: "math-gcd-lcm" }
      ],
    },
    {
      name: "Prime Numbers",
      className: "general",
      subject: "maths",
      language: "",
      sortOrder: 1,
      topics: [
        { name: "Prime Numbers", id: "math-primes" }
      ],
    },
    {
      name: "Algebra",
      className: "general",
      subject: "maths",
      language: "",
      sortOrder: 2,
      topics: [
        { name: "Algebra", id: "math-algebra" }
      ],
    },
    // Science topics
    {
      name: "Physics Basics",
      className: "general",
      subject: "science",
      language: "",
      sortOrder: 0,
      topics: [
        { name: "Physics Basics", id: "science-physics" }
      ],
    },
    {
      name: "Chemistry Basics",
      className: "general",
      subject: "science",
      language: "",
      sortOrder: 1,
      topics: [
        { name: "Chemistry Basics", id: "science-chemistry" }
      ],
    },
    {
      name: "Biology Basics",
      className: "general",
      subject: "science",
      language: "",
      sortOrder: 2,
      topics: [
        { name: "Biology Basics", id: "science-biology" }
      ],
    },
    // Coding topics
    {
      name: "Loops",
      className: "general",
      subject: "coding",
      language: "",
      sortOrder: 0,
      topics: [
        { name: "Loops", id: "code-loops" }
      ],
    },
    {
      name: "Arrays",
      className: "general",
      subject: "coding",
      language: "",
      sortOrder: 1,
      topics: [
        { name: "Arrays", id: "code-arrays" }
      ],
    },
    {
      name: "Strings",
      className: "general",
      subject: "coding",
      language: "",
      sortOrder: 2,
      topics: [
        { name: "Strings", id: "code-strings" }
      ],
    },
    {
      name: "Algorithms",
      className: "general",
      subject: "coding",
      language: "",
      sortOrder: 3,
      topics: [
        { name: "Algorithms", id: "code-algorithms" }
      ],
    },
    {
      name: "Recursion",
      className: "general",
      subject: "coding",
      language: "",
      sortOrder: 4,
      topics: [
        { name: "Recursion", id: "code-recursion" }
      ],
    },
  ];

  for (const moduleData of seedData) {
    const { topics, ...moduleFields } = moduleData;

    const mod = await prisma.module.upsert({
      where: {
        className_subject_language_name: {
          className: moduleFields.className,
          subject: moduleFields.subject,
          language: moduleFields.language ?? "",
          name: moduleFields.name,
        },
      },
      update: { sortOrder: moduleFields.sortOrder },
      create: {
        ...moduleFields,
        topics: {
          create: topics.map((topic, i) => ({
            id: topic.id, // Use the frontend topic ID
            name: topic.name,
            sortOrder: i,
          })),
        },
      },
      include: { topics: true },
    });

    console.log(
      `✅ Module: ${mod.className}/${mod.subject}${mod.language ? "/" + mod.language : ""} → ${mod.name} (${mod.topics.length} topics)`
    );
  }

  console.log("\n🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
