# Grateful — Gratitude Journal

A calm, mobile-first web app for daily gratitude practice. Record three things you're grateful for each day, add an optional reflection, and browse your journal over time.

## Features

- **Today** — Guided prompts for three gratitudes plus an optional reflection
- **History** — Browse and manage past entries
- **Streak** — Consecutive-day counter to encourage consistency
- **Offline-first** — Entries persist in your browser via `localStorage` (no account required)

## Getting started

```bash
cd gratitude-journal
npm install
npm run dev
```

Open the URL shown in the terminal (default `http://localhost:5173`). Works best on mobile or with your browser's device toolbar for a phone-sized viewport.

## Scripts

| Command        | Description              |
| -------------- | ------------------------ |
| `npm run dev`  | Start development server |
| `npm run build`| Production build         |
| `npm run preview` | Preview production build |

## Tech stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript
- CSS custom properties, mobile-safe areas, touch-friendly controls

## Roadmap ideas

- Export / backup entries
- Installable PWA with service worker
- Mood or emoji tags
- Reminder notifications
