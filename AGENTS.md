# AGENTS.md

Next.js 14 App Router + TypeScript + Tailwind app (single package, no monorepo, no tests, no CI).

## Commands
- Run npm through `cmd /c npm ...` or `npm.cmd` on this Windows box: PowerShell script execution
  is disabled, so bare `npm`/`npx` fail with a `*.ps1 cannot be loaded` error.
- `npm run dev` — dev server on :3000.
- `npm run build` — the real end-to-end check; run it after non-trivial changes.
- `npx tsc --noEmit` — typecheck. Currently passes clean; use this as the fast verification step.
- `npm run lint` is broken here: no `eslint` dependency or config exists, so `next lint` drops into an
  interactive "install ESLint?" prompt. Don't let it scaffold config; typecheck instead.
- `npm run db:check` / `npm run seed` — connect to `MONGODB_URI` and report collections / seed the
  DB. Both are plain Node scripts that load `.env.local` themselves (`--env-file-if-exists`), so
  Next's env loading is not involved.
- `npm run cloud:check` — signs a real 1x1 Cloudinary upload and destroys it, proving the media
  credentials work without leaving anything in the account.
- No test runner is configured. Verify behavior by building and exercising routes manually.

## Env files
- Exactly two: `.env.example` (template, no secrets) and `.env.local` (real values, never commit).
  Do not add a `.env`.
- `.env.local` currently targets the Atlas cluster `syllavue` and also holds Cloudinary keys. Do not
  print its values or copy them into tracked files.
- Atlas is configured with the **standard** `mongodb://` string listing the three shard hosts, not
  `mongodb+srv://`. SRV lookup fails in this sandbox (`querySrv ECONNREFUSED`) while direct TCP to
  the shards works — don't "simplify" it back to SRV.
- Never reintroduce a hardcoded connection string — `scripts/seed.mjs` and
  `scripts/check-db.mjs` read only env.

## Content lives in code, not MongoDB
- `src/data/coursesData.ts` (`COURSES_CATALOG`: 15 newbie / 15 student / 20 professional),
  `src/data/examsData.ts` (`EXAMS_CATALOG`, includes `newbie-final-exam` / `student-final-exam`),
  `src/data/vocabularyData.ts`, `src/data/lessonsData.ts` are the source of truth.
- API routes and pages import these modules directly. Editing the `courses` / `exams` /
  `vocabulary` Mongo collections changes nothing in the UI — only `/api/admin/seed` and
  `scripts/seed.mjs` write them.
- `SAMPLE_LESSONS` holds only a handful of hand-written lessons; `getLessonContent()` fabricates a
  generic 6-stage lesson for every other `courseId`/`lessonId`. Add real lesson content there.

## Persistence
- Go through `dbStore` (`src/lib/db-store.ts`), not raw Mongoose models. Each method tries Mongo and
  silently falls back to in-process `Map`s with a `console.warn`. With Mongo down, writes appear to
  succeed but are lost on restart and are not shared between instances — don't chase the driver.
- `dbStore` covers users, progress, exam attempts, certificates, writing/speaking submissions,
  study plans, streak/activity, reset tokens, and analytics. If a feature needs a new query, add it
  here (Mongo branch + in-memory branch) instead of importing models in a route.
- `getAdminAnalytics()` is computed from Mongo (user counts, active-today, completions, submissions,
  mode split). It no longer returns hardcoded floors; real zeros are expected on a fresh DB.
- Writing submissions may carry `imageUrl`/`imagePublicId`; speaking submissions may carry
  `audioUrl`/`audioPublicId` (Cloudinary). `GET /api/user/submissions` returns both histories.
- Platform thresholds live in the `platformsettings` collection (single doc, `key: 'platform'`) via
  `dbStore.getSettings()` / `saveSettings()`. `GET /api/settings` exposes them publicly so client
  previews match server grading; `GET/PATCH /api/admin/settings` is the admin editor.

## Cloudinary (media uploads)
- Server helper: `src/lib/cloudinary.ts` — signed REST calls, no SDK. Kinds and limits live in
  `UPLOAD_RULES` (`avatar` 2 MB image, `handwriting` 4 MB image, `speaking-audio` 8 MB audio
  uploaded as resource type `video`, `certificate`, `media`). Keep `src/lib/upload-client.ts` in sync.
- `POST /api/upload` (auth, multipart `file` + `kind`) uploads to
  `syllavue/<kind>/<userId>/...`; `DELETE /api/upload` only deletes publicIds inside the caller's
  folder. `GET /api/upload` reports whether the env keys are configured.
- Avatar flow: upload with kind `avatar` → `PATCH /api/user/profile` with `avatarUrl` +
  `avatarPublicId`; replacing or clearing the avatar destroys the previous asset.
- Consumers: `/profile` (avatar, name, history), writing notebook (canvas snapshot →
  `/api/writing/tracing`), speaking practice (MediaRecorder audio → `/api/ai/speaking-evaluate`).
- Admin settings panel reads `GET /api/admin/cloudinary` for status. Never expose the API secret.

## Transactional email (SMTP)
- `src/lib/mailer.ts` wraps nodemailer (`serverComponentsExternalPackages` in `next.config.mjs`).
  Env: `SMTP_HOST/PORT/SECURE/USER/PASS`, `MAIL_FROM`, `MAIL_REPLY_TO`. App-password spaces are
  stripped. `sendMail()` **never throws** — it returns `{ sent, skipped?, error? }`, so signup,
  reset and certificate issuance can't fail because mail is down. Unset credentials just log a
  warning.
- Templates live in `src/lib/email-templates.ts` (table-based inline styles, navy/blue/purple).
  Wired flows: forgot-password → reset link, register → welcome, reset-password and
  `PATCH /api/user/password` → "password changed" alert, `/api/assessments/submit` → certificate
  email with the public verify link.
- Links are absolute via `getAppBaseUrl(req)` (`src/lib/app-url.ts`): uses `NEXT_PUBLIC_APP_URL`
  when it isn't localhost, otherwise the request origin.
- If a send fails and `NODE_ENV !== 'production'`, forgot-password also returns `devResetUrl` so the
  reset flow still works without a mail server. Never returned in production.
- Diagnostics: `npm run mail:check` (auth only) and `npm run mail:check -- --send you@gmail.com`
  (real delivery). Admin JSON: `GET /api/admin/email?verify=1`.
- Gmail requires 2-Step Verification + a 16-char App Password; the `From` address must be the
  authenticated mailbox (or a verified alias), otherwise Gmail rewrites/rejects it.

## Auth and routing
- JWT in the `syllavue_token` cookie; helpers in `src/lib/auth.ts` (`getSessionUser()`, `signToken`).
- There is no `middleware.ts`. Auth is enforced inside each `/api/**/route.ts`; all pages are client
  components (`'use client'`) that call `/api/auth/me` and render `<Navbar />` themselves (the root
  layout only sets metadata and body classes).
- `/api/admin/seed` (GET and POST) has no auth check and seeds the admin account.
- `POST /api/auth/login` accepts `admin@syllavue.com` / `AdminPassword2026!` without a DB lookup.
- Password reset is DB-backed: `POST /api/auth/forgot-password` stores a SHA-256 token hash with a
  30-min TTL; in non-production it also returns `devResetUrl` because no mail provider is wired.
  `POST /api/auth/reset-password` is single-use. `PATCH /api/user/password` changes a password with
  the current one.

## Business rules (`src/lib/mode-rules.ts`, `dbStore.checkUserCanAccessMode`)
- Mode gating: 15 courses per mode + final exam to unlock the next mode; student→professional also
  needs practicals. Enforced server-side — keep client previews in sync.
- A course completes only when all six stages (`learn`, `understand`, `practice`, `apply`,
  `aiFeedback`, `test`) are done and score ≥ the admin course threshold (default 70). Courses unlock
  sequentially per mode in `/api/courses`. Final exams grade against the admin final-exam threshold
  (default 75); other exams use their catalog `passingScore`.

## AI layer
- `src/lib/ai-service.ts` calls Gemini 1.5 Flash only when `GEMINI_API_KEY` is set, otherwise returns
  canned heuristics. An empty key is normal in dev; don't treat fallback text as a bug.

## Styling
- Use the custom Tailwind palette from `tailwind.config.ts`: `navy-50..950`,
  `brand-blue|purple|teal|amber|emerald` (+ `-light`), shadows `card` / `card-hover` / `glow`.
  Don't introduce default blue/indigo brand colors.

## Brand assets / favicon
- Favicon lives in the App Router metadata files: `src/app/favicon.ico` (16/32/48/64), `icon.svg`
  (vector master), `icon.png` (512) and `apple-icon.png` (180). `metadata.icons` in
  `src/app/layout.tsx` links them explicitly, because Next 14 drops the SVG when it auto-collects
  both `icon.svg` and `icon.png`.
- Artwork = white geometric "S" on the navbar gradient (`navy-900 → brand-blue → brand-purple`).
  `node scripts/generate-favicon.mjs` re-renders the PNG/ICO from the same geometry (no deps);
  bump the `?v=` query in `metadata.icons` afterwards because those routes are served `immutable`.
- Don't run `next build` while `npm run dev` is up — both own `.next`, and the build dies with
  "Cannot find module './chunks/vendor-chunks/next.js'".
