import { MAX_PAGES, type Page, type Region, type Zine } from "./types";
import { LAYOUT_TEMPLATES } from "./templates";

function clamp01(n: number): boolean {
  return n >= 0 && n <= 1;
}

function isValidRegion(r: Region): boolean {
  return (
    clamp01(r.x) &&
    clamp01(r.y) &&
    r.w > 0 &&
    r.h > 0 &&
    r.x + r.w <= 1.001 &&
    r.y + r.h <= 1.001 &&
    (r.type === "image" || r.type === "text")
  );
}

function isValidPage(p: Page): boolean {
  const validLayout = LAYOUT_TEMPLATES.some((t) => t.id === p.layoutTemplateId);
  return validLayout && p.regions.every(isValidRegion);
}

export function validateZine(zine: Zine): { ok: true } | { ok: false; error: string } {
  if (!zine.id || !zine.editSecret) {
    return { ok: false, error: "Invalid zine id or secret" };
  }
  if (zine.pages.length > MAX_PAGES) {
    return { ok: false, error: `Maximum ${MAX_PAGES} pages allowed` };
  }
  if (zine.pages.length === 0) {
    return { ok: false, error: "At least one page required" };
  }
  for (const page of zine.pages) {
    if (!isValidPage(page)) {
      return { ok: false, error: "Invalid page or region data" };
    }
  }
  return { ok: true };
}

export function normalizePageOrder(pages: Page[]): Page[] {
  return pages
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((p, i) => ({ ...p, order: i }));
}
