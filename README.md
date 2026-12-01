# SYLLAVUE – Learn. Speak. Express.
### AI-Powered English Communication Learning & Certification Platform

SYLLAVUE is a modern, responsive, production-ready English Communication Learning and Certification Platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **MongoDB / Mongoose**.

Designed for three distinct types of learners:
1. **English Newbie**: Absolute beginners who do not know English at all, taught from zero through visual letters, phonics, a digital 4-line handwriting canvas, and native-language support.
2. **Student**: School and college students aiming for academic excellence, active classroom participation, group discussions, and campus placement interviews.
3. **Professional**: Working professionals, managers, and executives mastering high-stakes business correspondence, boardroom presentations, diplomatic client negotiations, and leadership communication.

---

## 🚀 Key Highlights & Architectural Features

### 1. The 4 Essential Skills + Grammar & Vocabulary
- **Speaking**: Speech recorder, pronunciation analysis with phonetic feedback, extempore and interview simulation.
- **Listening**: Audio dialogues with pacing controls and comprehension challenges.
- **Reading**: Reading comprehension passages with editorial analyses and quick understanding checks.
- **Writing**: Special Newbie Writing System with digital canvas stroke tracing, missing letter tests, spelling dictation, and a daily writing notebook powered by AI grammar and syntax evaluation.

### 2. Strict Mode Progression & Unlocking Gates
- **English Newbie**: Initially only Newbie is accessible. Student and Professional remain locked. Completing all 15 Newbie courses and passing the Newbie Final Examination (>=75%) unlocks **both Student OR Professional mode**.
- **Student**: Initially only Student is accessible. Completing all 15 Student courses, practical assessments, and passing the Student Final Exam unlocks **Professional mode**.
- **Professional**: Direct access available with 20 advanced workplace courses and leadership certification.
- *All rules are enforced both client-side and server-side on API endpoints.*

### 3. The 6-Stage Pedagogy for Every Course
Every course follows a systematic six-stage learning process:
1. **LEARN**: Audio-visual instruction, core vocabulary, and native-language explanations.
2. **UNDERSTAND**: Real-world workplace/campus dialogue scenarios and quick checks.
3. **PRACTICE**: Interactive MCQs, fill-in-the-blanks, matching pairs, and sentence arrangement.
4. **APPLY**: Realistic speaking or writing application task.
5. **AI FEEDBACK**: Instant AI evaluation of grammar, spelling, clarity, and polished revisions.
6. **COURSE TEST**: Assessment with a 70% passing threshold (admin-configurable) to verify retention.

### 4. Special AI Features
- **AI English Learning Assistant**: Real-time tutor aware of learner's mode and native language.
- **AI Voice Conversation**: Interactive conversational partner across scenarios (shopping, campus interview, directions, corporate meetings).
- **AI Writing Correction**: Sentence structure, spelling error highlight, grammar feedback, and polished revisions.
- **Pronunciation Practice**: Web Speech API audio transcription matched against target phrases with phonetic guidance.
- **Daily Vocabulary Challenge**: Word of the Day with definition, audio, translations in 11+ languages, and quiz retention drills.
- **Smart Revision System**: Automatically surfaces weak skills, repeated mistakes, and targeted refresher drills.

### 5. Verifiable Certification & Gamification
- Official Certificates with unique IDs (e.g. `SYL-NEWBIE-2026-9843`), distinction grades, issue dates, and public verification links.
- Public Verification portal (`/verify-certificate/[id]`).
- Streaks, XP points, and achievement badges.
- Personal Study Planner with daily minute goals, preferred times, and streak tracking.

### 6. Learner Profile, Media & Account Security
- **Profile page** (`/profile`): avatar upload, display-name editing, XP/streak/badge summary, and
  saved writing/speaking history.
- **Cloudinary media pipeline**: server-signed uploads for avatars, handwriting canvas snapshots,
  and recorded speaking audio; per-user folders with strict type/size validation and ownership
  checks on delete.
- **Speaking practice** now captures real audio (MediaRecorder) alongside the Web Speech transcript
  and stores it with the AI evaluation.
- **Account security**: change password with the current password, plus a single-use, 30-minute,
  hashed password-reset token flow.
- **Admin configuration**: course / final-exam pass marks persist in MongoDB and drive both server
  grading and the learner-facing previews (via `GET /api/settings`).

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide React, Canvas-Confetti |
| **Backend** | Next.js Route Handlers & Server Actions, Node.js, JWT Cookie Sessions, Bcrypt.js |
| **Database** | MongoDB / MongoDB Atlas, Mongoose ODM (with resilient in-memory fallback store) |
| **AI Layer** | Google Gemini 1.5 Flash REST API Integration (with intelligent heuristic fallback engine) |
| **Audio & Speech** | Web Speech API (SpeechRecognition & SpeechSynthesis) |
| **Media & Storage**| Cloudinary CDN integration architecture |

---

## ⚙️ Environment Variables Configuration

The project uses a single local env file: **`.env.local`** (see `.env.example` for the full list).
Real credentials belong only in `.env.local` and are never committed to the repo.

```env
# Application
NEXT_PUBLIC_APP_NAME="SYLLAVUE"
NEXT_PUBLIC_APP_TAGLINE="Learn. Speak. Express."
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Database
# Either a local instance...
MONGODB_URI="mongodb://127.0.0.1:27017/syllavue"
# ...or your own Atlas standard connection string (explicit shard hosts; the
# mongodb+srv:// form needs working SRV DNS):
# MONGODB_URI="mongodb://<user>:<password>@<shard-00>:27017,<shard-01>:27017,<shard-02>:27017/syllavue?ssl=true&authSource=admin&retryWrites=true&w=majority"

# Authentication Secret
JWT_SECRET="syllavue_super_secure_jwt_secret_key_production_2026_xyz123"

# Google Gemini AI Integration (Get key from https://aistudio.google.com/)
GEMINI_API_KEY=""

# Cloudinary Media Storage
# Required for avatar / handwriting / speaking-audio uploads.
# Get these from https://console.cloudinary.com/ → Settings → API Keys.
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
CLOUDINARY_UPLOAD_PRESET="syllavue_uploads"

# Admin Initial Credentials
ADMIN_EMAIL="admin@syllavue.com"
ADMIN_PASSWORD="AdminPassword2026!"
```

---

## 🏁 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure, check and seed the database
`.env.local` is already pointed at the project's Atlas database. To use your own, replace
`MONGODB_URI` with a local URI or an Atlas standard connection string (explicit shard hosts).

```bash
npm run db:check     # verify the URI connects
npm run cloud:check  # verify Cloudinary uploads work (uploads + deletes a test pixel)
npm run seed         # seed admin account, 50 courses, exams and vocabulary
```

Both scripts load `.env.local` automatically. The app keeps working without a database through an
in-memory fallback, but that data is lost on restart.

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
npm run start
```

### 5. Admin Access
Sign in with the administrator credentials:
- **Email**: `admin@syllavue.com`
- **Password**: `AdminPassword2026!`

---

## 📜 50 Courses Structure Overview

- **English Newbie (15 Courses)**: Alphabet Learning, Phonics & Sounds, Basic Vocabulary, Word Reading, Basic Writing & Canvas Tracing, Basic Grammar, Sentence Formation, Everyday Expressions, Listening for Beginners, Basic Speaking, Reading Comprehension, Conversation Practice, Native Language Support, Interactive Games, Confidence Building.
- **Student Track (15 Courses)**: Foundation, Grammar Academy (12 Tenses), Vocabulary Builder, Complex Sentence Formation, Daily Campus Communication, Lecture Listening, Critical Reading, Academic Writing, Extempore Speaking, Pronunciation Training, College Communication, Group Discussion (GD), Presentation Skills, Resume & Interview Mastery, Campus Placement Communication.
- **Professional Track (20 Courses)**: Workplace Foundation, Professional Grammar, Business Vocabulary, Executive Syntax, Office Communication, Active Listening, Professional Reading, Corporate Writing, Boardroom Speaking, Pronunciation & Global Accent, Email Diplomacy, Meeting Facilitation & MoM, Public Speaking & Pitches, Client Relationship & De-escalation, Team 1-on-1s & Feedback, BATNA Negotiation Skills, Leadership Vision Casting, Senior Career Growth, Global Corporate Etiquette, Personality & Lifelong Fluency.
