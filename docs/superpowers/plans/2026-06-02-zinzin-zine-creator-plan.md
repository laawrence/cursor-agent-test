# Zinzin Zine Creator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a mobile-first Next.js zine creator with secret edit URLs, public view URLs, remix, and serverless persistence per the approved v1 spec.

**Architecture:** Next.js App Router in `zinzin/` with Route Handlers for CRUD/remix/upload; storage adapters (file-based locally, Vercel KV + Blob in production); normalized region coordinates on a paper-toned canvas.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS 4, `@vercel/kv`, `@vercel/blob`, `nanoid`, `next/font`

---

### Task 1: Core types and layout templates

**Files:**
- Create: `zinzin/src/lib/zine/types.ts`
- Create: `zinzin/src/lib/zine/templates.ts`
- Create: `zinzin/src/lib/zine/validation.ts`
- Create: `zinzin/src/lib/zine/defaults.ts`

- [ ] Define `Zine`, `Page`, `Region`, layout IDs, font IDs
- [ ] Export `LAYOUT_TEMPLATES` with default regions per template
- [ ] `createEmptyZine()`, `createPageFromTemplate()`, `mergeTemplateIntoPage()`
- [ ] `validateZine()` — max 5 pages, region bounds 0–1

### Task 2: Storage layer

**Files:**
- Create: `zinzin/src/lib/storage/zine-store.ts`
- Create: `zinzin/src/lib/storage/blob-store.ts`
- Create: `zinzin/src/lib/storage/index.ts`
- Create: `zinzin/src/lib/urls.ts`

- [ ] File store under `.data/zines` for local dev
- [ ] KV store when `KV_REST_API_URL` set
- [ ] Blob upload with local fallback to `.data/uploads`
- [ ] `stripSecret()` for public GET responses

### Task 3: API routes

**Files:**
- Create: `zinzin/src/app/api/zines/route.ts`
- Create: `zinzin/src/app/api/zines/[id]/route.ts`
- Create: `zinzin/src/app/api/zines/[id]/remix/route.ts`
- Create: `zinzin/src/app/api/upload/route.ts`

- [ ] POST create, GET view, PUT update with `key`, POST remix, POST upload

### Task 4: Shared UI components

**Files:**
- Create: `zinzin/src/components/zine/ZinePageCanvas.tsx`
- Create: `zinzin/src/components/zine/PageRenderer.tsx`

- [ ] Render regions, backgrounds, borders, polaroid rotation, halftone filter

### Task 5: Editor

**Files:**
- Create: `zinzin/src/app/e/[id]/page.tsx`
- Create: `zinzin/src/components/editor/EditorClient.tsx`
- Create: `zinzin/src/components/editor/PageStrip.tsx`
- Create: `zinzin/src/components/editor/LayoutPicker.tsx`
- Create: `zinzin/src/components/editor/PageSettingsPanel.tsx`
- Create: `zinzin/src/components/editor/SharePanel.tsx`

- [ ] Load zine with edit key, autosave, page CRUD, region edit, share links

### Task 6: Viewer and landing

**Files:**
- Modify: `zinzin/src/app/page.tsx`
- Create: `zinzin/src/app/z/[id]/page.tsx`
- Modify: `zinzin/src/app/layout.tsx`, `globals.css`

- [ ] Landing create flow, smooth-scroll viewer, remix button

### Task 7: Config and docs

**Files:**
- Create: `zinzin/.env.example`
- Create: `zinzin/vercel.json`
- Modify: `README.md`

- [ ] `npm run build` passes; commit and PR
