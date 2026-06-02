# Zinzin Zine Creator — Design Spec (v1)

**Status:** Approved (Approach A)  
**Date:** 2026-06-02  
**Stack:** Next.js App Router on Vercel (serverless)

---

## 1. Summary

Zinzin is a mobile-first web app for creating and sharing online “zines.” Users compose up to five scrollable pages from layout templates, add images and text, customize page backgrounds and borders, and share via URL. There are no accounts in v1: each zine has a secret edit link and a separate view link. Viewers can remix a zine into their own copy.

---

## 2. Requirements (locked)

| Area | Decision |
|------|----------|
| **Persistence** | No login — secret **edit URL** + separate **view URL** |
| **Sharing** | View + **remix** (duplicate → new zine, new edit link) |
| **Media** | Upload from device or image URL |
| **Typography** | Basic font family, size, color, alignment |
| **Placement** | Depends on layout; regions can be resized/reordered after template selection |
| **Backgrounds / borders** | Per page (layout/page level) |
| **Pages** | Up to 5; add until max; reorder and delete |
| **Layouts** | Starter set of templates; resize/reorder regions after pick |
| **Aesthetic** | Gritty photocopied zine + minimal chrome |
| **Platform** | Phone-first creation; desktop supported but not optimized |
| **v1 exclusions** | Comments, likes, public gallery, accounts, PDF/print, collaborative editing, page animations, stock search |
| **Infra** | Serverless (Vercel) |

---

## 3. Technical approach — Approach A (approved)

### Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js (App Router) |
| Hosting | Vercel |
| Zine documents | Vercel KV or Vercel Postgres (JSON per zine) |
| Images | Vercel Blob |
| API | Next.js Route Handlers |

### Rationale

- Single deploy for viewer, editor, and API
- Good mobile SSR for read-only viewer pages
- Edit-token validation and remix cloning stay on the server
- Minimal ops for v1

### Alternatives considered (not chosen for v1)

- **B:** Vite SPA + Cloudflare Workers + R2 + KV — more wiring, two deploy surfaces
- **C:** Supabase — heavier than needed before accounts exist

---

## 4. URL model

| Purpose | Pattern | Notes |
|---------|---------|--------|
| **View (share)** | `https://zinzin.app/z/{zineId}` | Read-only; vertical scroll through pages |
| **Edit** | `https://zinzin.app/e/{zineId}?key={editSecret}` | Full editor; anyone with link can edit |
| **Remix** | `POST /api/zines/{id}/remix` | Returns new `zineId` + edit secret; redirect to new edit URL |

- Zines do **not** expire in v1.
- `editSecret` is never returned from the public view API.
- Remix performs **full server-side copy** of zine JSON and images (new blobs) so remixed zines remain valid if originals change or are removed.

---

## 5. Data model

### Zine document

```ts
interface Zine {
  id: string
  editSecret: string // stored server-side only; required on PUT/upload
  title?: string
  pages: Page[] // max 5
  createdAt: string // ISO 8601
  updatedAt: string
}
```

### Page

```ts
interface Page {
  id: string
  order: number
  layoutTemplateId: LayoutTemplateId
  background: {
    color?: string
    textureId?: string // preset id, e.g. paper-noise
  }
  border: {
    width: number
    style: 'solid' | 'rough' | 'torn'
    color: string
  }
  regions: Region[]
}
```

### Region

Normalized coordinates (0–1) relative to page canvas for responsive rendering.

```ts
interface Region {
  id: string
  type: 'image' | 'text'
  x: number
  y: number
  w: number
  h: number
  zIndex: number
  image?: {
    url: string // Blob URL or stored reference
    crop?: { x: number; y: number; w: number; h: number }
    filter?: 'none' | 'halftone' | 'grayscale'
  }
  text?: {
    content: string
    fontFamily: FontFamilyId
    fontSize: number
    color: string
    align: 'left' | 'center' | 'right'
  }
}
```

### Layout template IDs (v1)

| ID | Name | Default regions |
|----|------|-----------------|
| `full-bleed` | Full bleed | One full-page image |
| `grid-2x2` | 2×2 grid | Four equal image slots |
| `split-h` | Split horizontal | Image top, text bottom (resizable divider) |
| `split-v` | Split vertical | Image left, text right |
| `polaroid` | Polaroid | Centered image + caption band; slight rotation on render |
| `hero-caption` | Hero + caption | Large image + text strip below |
| `freeform` | Collage | 2–3 movable regions |

Applying a template **merges** with existing content where region types match; otherwise new empty slots are created.

### Font presets (v1)

- Typewriter (e.g. `Special Elite` or similar)
- Condensed sans
- One display face for titles

Exact font files loaded via `next/font` or self-hosted WOFF2.

---

## 6. API surface

| Method | Route | Auth | Purpose |
|--------|-------|------|---------|
| `POST` | `/api/zines` | None | Create zine; returns `id`, `editSecret`, URLs |
| `GET` | `/api/zines/[id]` | None | View payload (no secret) |
| `PUT` | `/api/zines/[id]` | `key` query or header | Update zine JSON |
| `POST` | `/api/zines/[id]/remix` | None | Clone zine + images → new zine |
| `POST` | `/api/upload` | `key` + `zineId` | Image upload → Blob URL |

### Limits and abuse (v1)

- Max **5 pages** per zine (enforced server-side)
- Image upload max **5 MB** per file
- Rate limit: create zine and upload endpoints (e.g. per IP, Vercel middleware or Upstash)
- URL import: server fetches image with timeout and size cap; reject non-image content types

### Error responses

Standard JSON: `{ error: string, code?: string }` with appropriate HTTP status.

---

## 7. Editor flow (mobile-first)

```mermaid
flowchart TD
  Landing[Landing: Create a zine] --> Create[POST /api/zines]
  Create --> Edit[/e/id?key=...]
  Edit --> Strip[Page strip: thumbs max 5]
  Strip --> AddPage[Add page: pick layout]
  AddPage --> Canvas[Canvas: edit regions]
  Canvas --> Settings[Page settings: bg + border]
  Canvas --> Share[Share: copy view link]
  Share --> EditLink[Optional: copy edit link with warning]
```

1. **Landing** — “Create a zine” (no login).
2. **New zine** — API creates id + secret → redirect to edit URL.
3. **Page strip** — thumbnails; add / delete / drag reorder (max 5).
4. **Add page** — modal or sheet to pick layout from starter set.
5. **Canvas** — tap region → image (gallery / camera / URL) or text; drag to move; handles to resize where allowed.
6. **Page settings** — background preset or custom color; border width/style/color.
7. **Share** — copy view link; optional edit link with “anyone with this link can edit” warning.

**Autosave:** debounced `PUT` with `key` (~500–800 ms); UI shows Saved / Saving / Error toast. No offline queue in v1.

---

## 8. Viewer + remix

- Vertical **smooth scroll** between pages (snap optional; default smooth for v1 unless user requests snap later).
- Minimal chrome: title, remix button, optional “made with Zinzin.”
- **Remix** — `POST` remix → redirect to new edit URL with fresh secret.
- No comments, likes, or discovery gallery.

---

## 9. Visual design

### Chrome (app UI)

- Minimal: icon buttons, one accent color, paper-toned surfaces
- Safe areas respected on iOS

### Zine pages (content)

- Base paper: `#f4f0e8`
- Subtle paper noise texture (CSS or small tile)
- Optional halftone filter on images
- Polaroid layout: slight rotation (±1°), drop shadow
- Borders: rough/torn presets + solid; per-page only

### Typography on canvas

- Font family, size, color, alignment only (no bold/italic toggles required for v1 unless trivial via font variants)

---

## 10. Architecture

```mermaid
flowchart LR
  subgraph client [Mobile browser]
    Editor[Editor]
    Viewer[Viewer]
  end
  subgraph vercel [Vercel]
    API[Route Handlers]
    Blob[(Blob)]
    Store[(KV or Postgres)]
  end
  Editor -->|PUT + key| API
  Editor -->|upload| API
  Viewer -->|GET| API
  Viewer -->|Remix POST| API
  API --> Store
  API --> Blob
```

### Key modules (planned)

| Path | Responsibility |
|------|----------------|
| `app/page.tsx` | Landing |
| `app/e/[id]/page.tsx` | Editor shell |
| `app/z/[id]/page.tsx` | Viewer |
| `app/api/zines/route.ts` | Create |
| `app/api/zines/[id]/route.ts` | GET / PUT |
| `app/api/zines/[id]/remix/route.ts` | Remix |
| `app/api/upload/route.ts` | Upload |
| `components/editor/*` | Canvas, regions, page strip |
| `components/viewer/*` | Scroll viewer |
| `lib/zine/*` | Types, validation, template defaults |
| `lib/storage/*` | KV/Postgres + Blob helpers |

---

## 11. Environment variables

| Variable | Purpose |
|----------|---------|
| `KV_*` or `POSTGRES_URL` | Zine document store |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob |
| `NEXT_PUBLIC_APP_URL` | Canonical base for generated links |

---

## 12. Security

- Edit secret: cryptographically random (e.g. 32 bytes, base64url)
- Validate `key` on every mutating request
- Do not expose `editSecret` in GET view responses
- Sanitize text content for XSS on render (React default escaping; no `dangerouslySetInnerHTML` for user text)
- CORS: same-origin for API in v1

---

## 13. Out of scope (v1)

- User accounts and “My zines”
- Public gallery / discovery
- Comments and likes
- Collaborative editing
- PDF export and print ordering
- Animations between pages
- Stock image search
- Offline edit queue
- Desktop-optimized layout tools

---

## 14. Open decisions (defaults)

| Topic | Default |
|-------|---------|
| Viewer scroll | Smooth scroll between pages |
| Default zine title | “Untitled zine” |
| Image remix | Full server-side blob copy |
| Document store | Vercel KV for v1 simplicity; migrate to Postgres if querying needs grow |

---

## 15. Success criteria (v1 done)

- [ ] User can create a zine on phone without login
- [ ] User can add up to 5 pages with 7 layout templates
- [ ] User can upload or URL-add images; edit text with basic typography
- [ ] User can set per-page background and border
- [ ] User can reorder/delete pages and resize/move regions per layout rules
- [ ] Share link opens read-only viewer
- [ ] Remix creates independent copy with new edit link
- [ ] Autosave persists changes with edit key
- [ ] Aesthetic reads as gritty photocopied zine with minimal UI

---

## 16. Approval record

- **Product choices:** Lawrence Humblet (Slack, 2026-06-02) — 1B, 2B, media/typography/placement, flexible layouts, gritty/minimal/phone/serverless
- **Technical approach:** Approach A (Next.js on Vercel) — approved 2026-06-02

**Next step:** Implementation plan (`docs/superpowers/plans/2026-06-02-zinzin-zine-creator-plan.md`) after spec review.
