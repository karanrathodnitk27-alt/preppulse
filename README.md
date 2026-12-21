# PrepPulse — AI-Powered Placement & Interview Prep Arena

**Live App:** [https://preppulse-tau.vercel.app](https://preppulse-tau.vercel.app)

PrepPulse is a full-stack Progressive Web App (PWA) built to help students and developers prepare for technical placements and software engineering interviews. It combines **Gemini AI-generated questions**, **spaced repetition**, **XP & streak gamification**, and **24/7 cross-device cloud sync** across desktop and mobile.

---

## Key Features

- **Placement Command Center:** Track your Level, XP, Daily Streak, Overall Accuracy, and Revision Queue from a unified dark-mode dashboard.
- **Today's Placement Workout (Daily Mix):** Generates a targeted `5 + 1` daily sprint tailored to your weakest topics (JavaScript, OOPS, Arrays, SQL, Python, etc.) plus a retention check.
- **Practice Arena:** Drill unlimited, non-repeating technical MCQs across core divisions:
  - **Web & Full Stack Development:** HTML, CSS, JavaScript, React, Next.js, Node.js, Express, REST APIs, Authentication, System Design Basics.
  - **CS Core Concepts:** OOPS, DBMS, Operating Systems, Computer Networks, SDLC.
- **Spaced Repetition Revision Queue:** Missed or bookmarked questions automatically enter a spaced repetition loop (`1d → 3d → 7d → 14d`) to lock in long-term retention.
- **Analytics & AI Reviews:** Monitor topic-level accuracy and receive personalized study plans powered by the Gemini API.
- **24/7 Cloud Sync & Offline Fallback:** Syncs progress seamlessly across PC and mobile via **Upstash Redis** on Vercel, with automatic fallback to local storage (`.data/user-state.json` & `localStorage`) and manual **Export / Import JSON** backups.
- **Installable PWA:** Powered by a custom service worker (`public/sw.js`) with cache-first static asset caching so it installs directly to your phone's home screen and loads instantaneously.

---

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router) & [TypeScript](https://www.typescriptlang.org/)
- **Styling:** Tailwind CSS
- **AI Engine:** [Google Gemini API](https://ai.google.dev/) (dynamic question generation & study plans with automatic static fallback)
- **Cloud Database / Sync:** [Upstash Redis](https://upstash.com/) (REST API)
- **Hosting & CI/CD:** [Vercel](https://vercel.com/)
- **Offline & Caching:** Custom Service Worker (`public/sw.js`) + `manifest.ts`

---

## Project Structure

```text
preppulse/
├── public/
│   ├── icons/                # PWA app icons
│   ├── apple-touch-icon.png
│   └── sw.js                 # Service worker for static asset caching
├── src/
│   ├── app/
│   │   ├── analytics/        # Performance charts & AI reviews
│   │   ├── api/              # /api/sync, /api/status, and AI routes
│   │   ├── daily/            # Today's Placement Workout (Daily Mix)
│   │   ├── practice/         # Topic-wise Practice Arena
│   │   ├── revision/         # Spaced Repetition Revision Queue
│   │   ├── layout.tsx
│   │   ├── manifest.ts       # PWA manifest configuration
│   │   └── page.tsx          # Placement Command Center dashboard
│   ├── components/           # Reusable UI components & SyncModal
│   ├── context/              # Global state & sync context
│   ├── data/                 # Built-in fallback question bank
│   ├── lib/                  # Storage, sync helpers, and Gemini integration
│   └── types/                # TypeScript interfaces
├── Start-PrepPulse.bat       # Windows production server launcher (LAN access)
├── next.config.ts
└── package.json
