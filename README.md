# Full-Stack Hybrid Engineering Handbook & Roadmap (2026)

An interactive, offline-capable PWA handbook covering **7 Phases**, **35 Step-by-Step Lessons**, **35 Micro-Quizzes**, **7 Shipped Milestones**, an **Interactive Request Flow Simulator**, and a **Hybrid Focus Timer**—with **Google Sign-In & Google Drive AppData Sync**.

## Features

- **Dual Theme**: Warm Paper (`light`) and Midnight Paper (`dark`) with `T` keyboard shortcut.
- **35 Enriched Lessons**: TL;DR takeaways, mental models, production use cases, interactive step checklists, Prism.js syntax-highlighted code blocks, debugging traps, 15-min drills, micro-quizzes, and personal notes.
- **Interactive Request Flow Lab**: Step-by-step trace of `POST /api/tasks/` from React to PostgreSQL, including 4 failure/happy-path simulations (`201`, `401`, `CORS`, `400`).
- **Google Login & Cloud Sync**: Uses **Google Identity Services** and the **Google Drive `appDataFolder`** API to sync mastered lessons, quiz passes, checklists, notes, and study streaks privately to your Google account—zero backend required.
- **Mobile & Desktop PWA**: Installable, responsive bottom navigation + slide-over reader, keyboard shortcuts (`/` or `Ctrl+K` search, `←`/`→` lesson nav, `Esc` close).

## Enabling Google Login for Your Live Site

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Enable **Google Drive API** under *APIs & Services → Library*.
3. Under *Credentials → Create Credentials → OAuth client ID*, choose **Web application**.
4. Add your live GitHub Pages origin (e.g., `https://<username>.github.io`) under **Authorized JavaScript origins**.
5. Paste the generated Client ID into [`js/config.js`](js/config.js) (or click **Sign in with Google** inside the app to configure it).

