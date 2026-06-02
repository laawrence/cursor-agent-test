# Zinzin

Mobile-first online zine creator. Compose up to five scrollable pages, share by URL, remix others' work.

<p align="center">
  <img src="docs/screenshots/landing.png" alt="Zinzin landing page — create a zine without an account" width="320" />
</p>

## Features

- No login — secret edit URL + public view URL
- Seven layout templates (full bleed, 2×2 grid, splits, polaroid, hero+caption, collage)
- Image upload or URL import; basic typography on text regions
- Per-page backgrounds and borders
- Reorder, delete, and resize/move regions
- Autosave with edit key
- Remix creates an independent copy with new images

### Editor

Edit pages on your phone: pick layouts, add images and text, style each page, and share when ready.

<p align="center">
  <img src="docs/screenshots/editor.png" alt="Editor with polaroid layout, page strip, and style controls" width="320" />
  &nbsp;
  <img src="docs/screenshots/editor-grid.png" alt="Editor showing a 2×2 photo grid layout" width="320" />
</p>

### Layout templates

Choose from seven starter layouts when adding or changing a page — full bleed, grids, splits, polaroid, and collage.

<p align="center">
  <img src="docs/screenshots/layouts.png" alt="Layout picker with seven template options" width="320" />
</p>

### Share by URL

Copy a read-only view link for friends, or share the secret edit link to keep collaborating.

<p align="center">
  <img src="docs/screenshots/share.png" alt="Share sheet with view and edit links" width="320" />
</p>

### Viewer & remix

Shared zines scroll vertically on mobile. Anyone can remix a zine into their own editable copy.

<p align="center">
  <img src="docs/screenshots/viewer.png" alt="Read-only viewer with multiple pages and Remix button" width="320" />
</p>

## Development

```bash
cd zinzin
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without Vercel env vars, zines persist to `.data/zines/` and uploads to `public/uploads/`.

### Regenerating screenshots

With the dev server running:

```bash
npx playwright install chromium
node scripts/capture-screenshots.mjs
```

## Deploy (Vercel)

1. Import the repo and set **Root Directory** to `zinzin`.
2. Add integrations: **Vercel KV** (or Upstash Redis) and **Vercel Blob**.
3. Set `NEXT_PUBLIC_APP_URL` to your production URL.

See `.env.example` for variables.

## Docs

- Design spec: `docs/superpowers/specs/2026-06-02-zinzin-zine-creator-design.md`
- Implementation plan: `docs/superpowers/plans/2026-06-02-zinzin-zine-creator-plan.md`
