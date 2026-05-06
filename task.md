# Backend Architecture & Refactoring Plan (Project: LevelUpEducation)

As the Senior Project Architect, I have analyzed the current project structure. 

## Current State Analysis
- **Monorepo setup**: The project uses npm workspaces with `apps/web` (Vite+React) and `apps/api` (Express).
- **Backend structure**: The API is currently a monolithic Node.js/Express application running from a single `src/index.js` file.
- **Data Layer**: There is no database; data (modules and topics) is hardcoded in memory using dummy data.
- **LLM Integration**: Calls to Gemini are made directly via `axios` with a simple text prompt.
- **Separation of Concerns**: Lacking. Routes, controllers, business logic, and configuration are all mixed in `index.js`.
- **Validation & Error Handling**: Very basic, no request schema validation, and simple `console.log` for errors.

## Phase 1: Architectural Refactoring (Separation of Concerns) ✅ COMPLETE
We need to move away from the monolithic `index.js` into a layered architecture to ensure scalability, maintainability, and testability.

- `[x]` **Directory Restructuring**: Create the standard layered directories inside `apps/api/src`:
  - `routes/`: Define API endpoints and attach controllers.
  - `controllers/`: Handle HTTP requests, extract parameters, and call services.
  - `services/`: Contain core business logic (e.g., AI generation, data fetching).
  - `middlewares/`: Custom Express middlewares (error handling, logging, validation).
  - `config/`: Environment variables and third-party service configurations.
  - `utils/`: Helper functions.
  - `validators/`: Zod validation schemas for request bodies.
- `[x]` **Refactor `index.js`**: Strip `index.js` down to just Express app initialization, middleware setup (CORS, JSON parsing), and route mounting.
- `[x]` **Remove Dummy Data**: Delete `src/content.js`, `src/modulesConfig.js`, and the hardcoded `MODULES` object in `src/index.js` so no dummy data is shipped.
- `[x]` **Create LLM Service**: Move the Gemini API call from the route into a dedicated `services/llm.service.js`.
- `[x]` **Centralized Environment Config**: Created `config/env.js` as single source of truth for all env vars with validation.
- `[x]` **Structured Logger**: Created `utils/logger.js` — timestamped, leveled logging replacing raw `console.log`.
- `[x]` **Cleanup Old Directories**: Removed orphaned root-level `controllers/` and `config/` empty directories.

## Phase 2: Robust LLM Integration ✅ COMPLETE
The current raw `axios` call to `gemini-pro` is brittle. We should upgrade the integration.

- `[x]` **Upgrade SDK**: Replace `axios` calls with the official `@google/generative-ai` SDK.
- `[x]` **Model Upgrade**: Migrate from the deprecated `gemini-pro` to `gemini-1.5-flash` for faster and more structured responses.
- `[x]` **Structured Outputs**: Utilize `responseMimeType: "application/json"` to enforce JSON output from the AI, plus sanitization of markdown fences as a safety net.
- `[x]` **Prompt Engineering**: Improved the system prompt to enforce strict JSON formatting, include educational quality guidelines, difficulty-specific instructions, and proper question structure.
- `[x]` **Lazy Initialization**: Gemini client initializes on first use (not on server boot), so the server starts even without an API key.
- `[x]` **Removed `axios` dependency**: Uninstalled from root `package.json`.

## Phase 3: Validation and Error Handling ✅ COMPLETE
APIs must be resilient to bad client input and internal errors.

- `[x]` **Input Validation**: Introduced `zod` (v4) to validate incoming request bodies for `/api/generate` with detailed schemas for topic, module, difficulty, count, questionType, etc.
- `[x]` **Global Error Handler**: Created `middlewares/errorHandler.js` with `AppError` class. All exceptions are caught and formatted into `{ success: false, error: { message: "...", code: "..." } }`.
- `[x]` **Async Wrappers**: Created `middlewares/asyncHandler.js` utility — controllers use `asyncHandler(fn)` instead of manual try/catch.
- `[x]` **Standardized API Responses**: All endpoints return `{ success: true, data: {...} }` for success or `{ success: false, error: { code, message } }` for errors.
- `[x]` **404 Handler**: Added a catch-all 404 middleware for undefined routes.
- `[x]` **Rate Limiting**: Added `express-rate-limit` on `/api/generate` to prevent abuse of the expensive AI endpoint.
- `[x]` **`.env.example`**: Created template file documenting all available environment variables.

## Phase 4: Data Persistence (Database Integration & Dynamic Data) ✅ COMPLETE
Hardcoded JSON files and dummy data are insufficient for a scalable application. We must rely purely on a real database and dynamic data entry.

- `[x]` **PostgreSQL + Prisma ORM**: Using Neon cloud PostgreSQL with Prisma v7 ORM and `@prisma/adapter-pg` driver adapter.
- `[x]` **Prisma Schema & Models**: Designed 6 data models:
  - `User`: Authentication with bcrypt-hashed passwords and role-based access (STUDENT/ADMIN).
  - `RefreshToken`: Secure token rotation for JWT refresh flow.
  - `Module`: Stores syllabus structure (className, subject, language, sort order).
  - `Topic`: Belongs to a module, stores individual topic names.
  - `Question`: Caches AI-generated questions to avoid redundant LLM calls.
  - `UserProgress`: Tracks per-topic question attempts and accuracy.
- `[x]` **Prisma Singleton**: `config/database.js` with connection pooling via `pg.Pool` and dev-mode query logging.
- `[x]` **DB-Backed Module Controller**: Replaced hardcoded in-memory data with Prisma queries.
- `[x]` **Admin CRUD Endpoints**: Built secure `POST/PUT/DELETE` endpoints for modules and topics, protected by `authenticate` + `authorize("ADMIN")` middleware.
- `[x]` **Seed Script**: `prisma/seed.js` populates the database with admin user, test student, and 13 modules with 39 topics.

## Phase 5: Authentication & Authorization ✅ COMPLETE
- `[x]` **JWT-Based Auth**: Full authentication system with access tokens (15min) and refresh tokens (7 days).
- `[x]` **Auth Controller**: Register, login, token refresh (with rotation), logout, and profile (`/api/auth/me`) endpoints.
- `[x]` **Auth Middleware**: `authenticate` (extracts JWT from Bearer header) and `authorize(...roles)` (restricts by role).
- `[x]` **Validation Schemas**: Zod schemas for register, login, and refresh token requests.
- `[x]` **Refresh Token Rotation**: Old refresh tokens are deleted when new ones are issued. Expired tokens are auto-cleaned.
- `[x]` **Password Hashing**: bcrypt with salt rounds of 12.
- `[x]` **User Progress Tracking**: Protected `/api/progress` endpoints to record attempts and view accuracy stats.
- `[x]` **Rate Limiting**: Added rate-limiting middleware (`express-rate-limit`) to prevent abuse of the expensive AI endpoint.

## Phase 6: Remaining Future Scope
- `[ ]` **Caching Layer**: Implement Redis caching for frequently requested modules/topics.
- `[ ]` **TypeScript Migration**: Convert the Node.js backend to TypeScript to share types seamlessly with the React frontend.
- `[ ]` **Question Caching in DB**: Save AI-generated questions to the `Question` table and serve cached versions before hitting the LLM.
- `[ ]` **Frontend Auth Integration**: Wire up the React frontend to use the new auth endpoints and protected APIs.
