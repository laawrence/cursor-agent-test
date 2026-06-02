import { nanoid } from "nanoid";
import type { LayoutTemplateId, Page, Region } from "./types";

export interface LayoutTemplate {
  id: LayoutTemplateId;
  name: string;
  description: string;
  defaultRegions: Omit<Region, "id">[];
}

function region(
  partial: Omit<Region, "id"> & { id?: string },
): Omit<Region, "id"> {
  const { id: _id, ...rest } = partial as Region;
  return rest;
}

export const LAYOUT_TEMPLATES: LayoutTemplate[] = [
  {
    id: "full-bleed",
    name: "Full bleed",
    description: "One image across the whole page",
    defaultRegions: [
      region({
        type: "image",
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        zIndex: 1,
        image: { url: "", filter: "none" },
      }),
    ],
  },
  {
    id: "grid-2x2",
    name: "2×2 grid",
    description: "Four equal photo slots",
    defaultRegions: [
      region({ type: "image", x: 0, y: 0, w: 0.5, h: 0.5, zIndex: 1, image: { url: "" } }),
      region({ type: "image", x: 0.5, y: 0, w: 0.5, h: 0.5, zIndex: 2, image: { url: "" } }),
      region({ type: "image", x: 0, y: 0.5, w: 0.5, h: 0.5, zIndex: 3, image: { url: "" } }),
      region({ type: "image", x: 0.5, y: 0.5, w: 0.5, h: 0.5, zIndex: 4, image: { url: "" } }),
    ],
  },
  {
    id: "split-h",
    name: "Split horizontal",
    description: "Image on top, text below",
    defaultRegions: [
      region({ type: "image", x: 0, y: 0, w: 1, h: 0.55, zIndex: 1, image: { url: "" } }),
      region({
        type: "text",
        x: 0.05,
        y: 0.58,
        w: 0.9,
        h: 0.38,
        zIndex: 2,
        text: {
          content: "",
          fontFamily: "typewriter",
          fontSize: 14,
          color: "#1a1a1a",
          align: "left",
        },
      }),
    ],
  },
  {
    id: "split-v",
    name: "Split vertical",
    description: "Image left, text right",
    defaultRegions: [
      region({ type: "image", x: 0, y: 0, w: 0.55, h: 1, zIndex: 1, image: { url: "" } }),
      region({
        type: "text",
        x: 0.58,
        y: 0.05,
        w: 0.38,
        h: 0.9,
        zIndex: 2,
        text: {
          content: "",
          fontFamily: "condensed",
          fontSize: 14,
          color: "#1a1a1a",
          align: "left",
        },
      }),
    ],
  },
  {
    id: "polaroid",
    name: "Polaroid",
    description: "Centered photo with caption",
    defaultRegions: [
      region({ type: "image", x: 0.12, y: 0.08, w: 0.76, h: 0.62, zIndex: 1, image: { url: "" } }),
      region({
        type: "text",
        x: 0.1,
        y: 0.74,
        w: 0.8,
        h: 0.2,
        zIndex: 2,
        text: {
          content: "",
          fontFamily: "typewriter",
          fontSize: 13,
          color: "#333",
          align: "center",
        },
      }),
    ],
  },
  {
    id: "hero-caption",
    name: "Hero + caption",
    description: "Large image with text strip",
    defaultRegions: [
      region({ type: "image", x: 0, y: 0, w: 1, h: 0.72, zIndex: 1, image: { url: "" } }),
      region({
        type: "text",
        x: 0.05,
        y: 0.76,
        w: 0.9,
        h: 0.2,
        zIndex: 2,
        text: {
          content: "",
          fontFamily: "display",
          fontSize: 18,
          color: "#1a1a1a",
          align: "center",
        },
      }),
    ],
  },
  {
    id: "freeform",
    name: "Collage",
    description: "Movable photo and text blocks",
    defaultRegions: [
      region({ type: "image", x: 0.05, y: 0.05, w: 0.55, h: 0.5, zIndex: 1, image: { url: "" } }),
      region({ type: "image", x: 0.45, y: 0.35, w: 0.5, h: 0.45, zIndex: 2, image: { url: "" } }),
      region({
        type: "text",
        x: 0.08,
        y: 0.62,
        w: 0.84,
        h: 0.3,
        zIndex: 3,
        text: {
          content: "",
          fontFamily: "typewriter",
          fontSize: 14,
          color: "#1a1a1a",
          align: "left",
        },
      }),
    ],
  },
];

export function getTemplate(id: LayoutTemplateId): LayoutTemplate {
  const t = LAYOUT_TEMPLATES.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown template: ${id}`);
  return t;
}

export function regionsFromTemplate(templateId: LayoutTemplateId): Region[] {
  const template = getTemplate(templateId);
  return template.defaultRegions.map((r) => ({
    ...r,
    id: nanoid(10),
    image: r.image ? { ...r.image } : undefined,
    text: r.text ? { ...r.text } : undefined,
  }));
}

export function mergeTemplateIntoPage(page: Page, templateId: LayoutTemplateId): Page {
  const incoming = regionsFromTemplate(templateId);
  const merged: Region[] = incoming.map((newRegion, i) => {
    const existing = page.regions.find((r) => r.type === newRegion.type && page.regions.indexOf(r) === i)
      ?? page.regions[i];
    if (!existing) return newRegion;
    if (existing.type === "image" && newRegion.type === "image" && existing.image?.url) {
      return { ...newRegion, image: { ...existing.image } };
    }
    if (existing.type === "text" && newRegion.type === "text" && existing.text?.content) {
      return { ...newRegion, text: { ...existing.text } };
    }
    return newRegion;
  });
  return {
    ...page,
    layoutTemplateId: templateId,
    regions: merged,
  };
}

export function createPageFromTemplate(
  templateId: LayoutTemplateId,
  order: number,
): Page {
  return {
    id: nanoid(10),
    order,
    layoutTemplateId: templateId,
    background: { color: "#f4f0e8", textureId: "paper-noise" },
    border: { width: 2, style: "rough", color: "#2a2a2a" },
    regions: regionsFromTemplate(templateId),
  };
}
