export type LayoutTemplateId =
  | "full-bleed"
  | "grid-2x2"
  | "split-h"
  | "split-v"
  | "polaroid"
  | "hero-caption"
  | "freeform";

export type FontFamilyId = "typewriter" | "condensed" | "display";

export type BorderStyle = "solid" | "rough" | "torn";

export type ImageFilter = "none" | "halftone" | "grayscale";

export interface Region {
  id: string;
  type: "image" | "text";
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
  image?: {
    url: string;
    crop?: { x: number; y: number; w: number; h: number };
    filter?: ImageFilter;
  };
  text?: {
    content: string;
    fontFamily: FontFamilyId;
    fontSize: number;
    color: string;
    align: "left" | "center" | "right";
  };
}

export interface Page {
  id: string;
  order: number;
  layoutTemplateId: LayoutTemplateId;
  background: {
    color?: string;
    textureId?: string;
  };
  border: {
    width: number;
    style: BorderStyle;
    color: string;
  };
  regions: Region[];
}

export interface Zine {
  id: string;
  editSecret: string;
  title?: string;
  pages: Page[];
  createdAt: string;
  updatedAt: string;
}

export type PublicZine = Omit<Zine, "editSecret">;

export const MAX_PAGES = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
