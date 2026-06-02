# Zinzin

Mobile-first online zine creator. Compose up to five scrollable pages, share by URL, remix others' work.

## Features

- No login — secret edit URL + public view URL
- Seven layout templates (full bleed, 2×2 grid, splits, polaroid, hero+caption, collage)
- Image upload or URL import; basic typography on text regions
- Per-page backgrounds and borders
- Reorder, delete, and resize/move regions
- Autosave with edit key
- Remix creates an independent copy with new images

## Development

```bash
cd zinzin
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without Vercel env vars, zines persist to `.data/zines/` and uploads to `public/uploads/`.

## Deploy (Vercel)

1. Import the repo and set **Root Directory** to `zinzin`.
2. Add integrations: **Vercel KV** (or Upstash Redis) and **Vercel Blob**.
3. Set `NEXT_PUBLIC_APP_URL` to your production URL.

See `.env.example` for variables.

## Docs

- Design spec: `docs/superpowers/specs/2026-06-02-zinzin-zine-creator-design.md`
- Implementation plan: `docs/superpowers/plans/2026-06-02-zinzin-zine-creator-plan.md`
