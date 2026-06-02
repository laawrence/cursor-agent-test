import { randomBytes } from "crypto";
import { nanoid } from "nanoid";
import { createPageFromTemplate } from "./templates";
import type { Zine } from "./types";

export function generateEditSecret(): string {
  return randomBytes(32).toString("base64url");
}

export function createEmptyZine(): Zine {
  const now = new Date().toISOString();
  const id = nanoid(12);
  return {
    id,
    editSecret: generateEditSecret(),
    title: "Untitled zine",
    pages: [createPageFromTemplate("full-bleed", 0)],
    createdAt: now,
    updatedAt: now,
  };
}
