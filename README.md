# SkillHub

A modern online learning management platform (LMS) built with Next.js 15, TypeScript, Tailwind CSS, and Framer Motion.

## Features

- **Multi-course architecture** — scalable data layer ready for unlimited courses
- **Home page** — hero, featured courses, categories, statistics, testimonials
- **Course catalog** — search, category filters, sorting
- **Course details** — curriculum, instructor info, progress tracking
- **Lesson viewer** — video, PDF, presentations, notes, navigation
- **Learning dashboard** — profile, enrolled courses, progress charts, activity
- **Resources library** — searchable downloadable materials
- **About page** — mission, goals, team
- **Dark mode** — system-aware theme toggle
- **Progress tracking** — localStorage-based lesson completion
- **Admin panel** — course/lesson CRUD, file uploads, local JSON database

## Admin Panel

Access at [http://localhost:3000/admin](http://localhost:3000/admin)

- **Dashboard** — overview stats and quick actions
- **Course Management** — create, edit, delete courses and lessons
- **File Library** — upload MP4, PDF, PPTX with drag-and-drop
- **Lesson assignment** — attach uploaded files to lessons

Uploaded files are stored in `public/uploads/` and course data in `data/courses-db.json`.

## Multilingual Support

- **Default language:** Kazakh (`kz`)
- **Also available:** Russian (`ru`)
- **Language switcher** in the header (instant switch, no page reload)
- **Preference stored** in `localStorage` (`skillhub-locale`)
- **Translation files:** `src/messages/kz.json`, `src/messages/ru.json`
- **Course content** for "Excel from Scratch" is fully translated in both languages

To add English later:
1. Add `"en"` to `src/i18n/config.ts`
2. Create `src/messages/en.json` (copy structure from `kz.json`)
3. Register in `src/lib/i18n/localize.ts`


**Excel from Scratch** — 8 lessons covering Excel from basics to data analysis.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React icons

## Project Structure

```
src/
├── app/                  # Pages and routing
├── components/           # Reusable UI components
│   ├── courses/
│   ├── dashboard/
│   ├── home/
│   ├── layout/
│   ├── lessons/
│   ├── resources/
│   └── ui/
├── context/              # Theme & progress providers
├── data/                 # Mock course data
└── lib/
    ├── api/              # Mock API layer
    ├── types/            # TypeScript interfaces
    └── utils/            # Helpers
```

## Adding New Courses

**Via Admin Panel (recommended):**
1. Go to `/admin/courses/new`
2. Upload materials at `/admin/uploads`
3. Add lessons and assign files at `/admin/courses/[id]`

**Via code (seed data):**
1. Add course data to `src/data/courses.ts` (used on first run to seed `data/courses-db.json`)
2. Delete `data/courses-db.json` to re-seed from defaults
