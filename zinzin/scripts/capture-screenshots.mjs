/**
 * Captures mobile viewport screenshots for the README.
 * Requires the dev server at http://localhost:3000.
 *
 * Usage: node scripts/capture-screenshots.mjs
 */
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "../docs/screenshots");
const VIEWPORT = { width: 390, height: 844 };

const DEMO_PAGES = [
  {
    id: "page1",
    order: 0,
    layoutTemplateId: "polaroid",
    background: { color: "#f4f0e8", textureId: "paper-noise" },
    border: { width: 3, style: "rough", color: "#2a2a2a" },
    regions: [
      {
        id: "img1",
        type: "image",
        x: 0.12,
        y: 0.08,
        w: 0.76,
        h: 0.62,
        zIndex: 1,
        image: {
          url: "https://picsum.photos/seed/zinzin1/800/600",
          filter: "halftone",
        },
      },
      {
        id: "txt1",
        type: "text",
        x: 0.1,
        y: 0.74,
        w: 0.8,
        h: 0.2,
        zIndex: 2,
        text: {
          content: "late night thoughts\nvol. 1",
          fontFamily: "typewriter",
          fontSize: 13,
          color: "#333",
          align: "center",
        },
      },
    ],
  },
  {
    id: "page2",
    order: 1,
    layoutTemplateId: "grid-2x2",
    background: { color: "#ebe6dc", textureId: "paper-noise" },
    border: { width: 2, style: "torn", color: "#1a1a1a" },
    regions: [
      {
        id: "g1",
        type: "image",
        x: 0,
        y: 0,
        w: 0.5,
        h: 0.5,
        zIndex: 1,
        image: { url: "https://picsum.photos/seed/zinzin2/400/400", filter: "grayscale" },
      },
      {
        id: "g2",
        type: "image",
        x: 0.5,
        y: 0,
        w: 0.5,
        h: 0.5,
        zIndex: 2,
        image: { url: "https://picsum.photos/seed/zinzin3/400/400", filter: "none" },
      },
      {
        id: "g3",
        type: "image",
        x: 0,
        y: 0.5,
        w: 0.5,
        h: 0.5,
        zIndex: 3,
        image: { url: "https://picsum.photos/seed/zinzin4/400/400", filter: "halftone" },
      },
      {
        id: "g4",
        type: "image",
        x: 0.5,
        y: 0.5,
        w: 0.5,
        h: 0.5,
        zIndex: 4,
        image: { url: "https://picsum.photos/seed/zinzin5/400/400", filter: "grayscale" },
      },
    ],
  },
  {
    id: "page3",
    order: 2,
    layoutTemplateId: "split-h",
    background: { color: "#f0ece4", textureId: "paper-noise" },
    border: { width: 2, style: "solid", color: "#444" },
    regions: [
      {
        id: "sh-img",
        type: "image",
        x: 0,
        y: 0,
        w: 1,
        h: 0.55,
        zIndex: 1,
        image: { url: "https://picsum.photos/seed/zinzin6/800/500", filter: "none" },
      },
      {
        id: "sh-txt",
        type: "text",
        x: 0.05,
        y: 0.58,
        w: 0.9,
        h: 0.38,
        zIndex: 2,
        text: {
          content: "Found this alley behind the print shop. The light was perfect — grainy, honest, real.",
          fontFamily: "typewriter",
          fontSize: 14,
          color: "#1a1a1a",
          align: "left",
        },
      },
    ],
  },
];

async function seedDemoZine() {
  const createRes = await fetch(`${BASE}/api/zines`, { method: "POST" });
  if (!createRes.ok) throw new Error(`Create failed: ${createRes.status}`);
  const { zine, editSecret } = await createRes.json();

  const demo = {
    ...zine,
    title: "Midnight Dispatch",
    pages: DEMO_PAGES,
  };

  const putRes = await fetch(`${BASE}/api/zines/${zine.id}?key=${encodeURIComponent(editSecret)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(demo),
  });
  if (!putRes.ok) throw new Error(`Update failed: ${putRes.status}`);

  return { zineId: zine.id, editSecret };
}

async function waitForImages(page) {
  await page.waitForFunction(() => {
    const imgs = [...document.querySelectorAll("img")];
    return imgs.length === 0 || imgs.every((img) => img.complete && img.naturalWidth > 0);
  }, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const { zineId, editSecret } = await seedDemoZine();
  const editUrl = `${BASE}/e/${zineId}?key=${encodeURIComponent(editSecret)}`;
  const viewUrl = `${BASE}/z/${zineId}`;

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  // Landing
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.screenshot({ path: join(OUT_DIR, "landing.png") });

  // Editor — polaroid page
  await page.goto(editUrl, { waitUntil: "networkidle" });
  await waitForImages(page);
  await page.screenshot({ path: join(OUT_DIR, "editor.png") });

  // Layout picker
  await page.getByRole("button", { name: "Change layout" }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT_DIR, "layouts.png") });
  await page.getByRole("button", { name: "Close" }).click();

  // Page style
  await page.getByRole("button", { name: "Page style" }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT_DIR, "page-style.png") });
  await page.getByRole("button", { name: "Close" }).click();

  // Share sheet
  await page.getByRole("button", { name: "Share" }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT_DIR, "share.png") });
  await page.getByRole("button", { name: "Close" }).click();

  // Editor — 2x2 grid (page 2)
  await page.locator("button").filter({ has: page.locator(".scale-\\[0\\.15\\]") }).nth(1).click();
  await waitForImages(page);
  await page.screenshot({ path: join(OUT_DIR, "editor-grid.png") });

  // Viewer
  await page.goto(viewUrl, { waitUntil: "networkidle" });
  await waitForImages(page);
  await page.screenshot({ path: join(OUT_DIR, "viewer.png"), fullPage: true });

  await browser.close();
  console.log(`Screenshots saved to ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
