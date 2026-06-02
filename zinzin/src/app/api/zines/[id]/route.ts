import { NextResponse } from "next/server";
import { getEditKey, jsonError } from "@/lib/api";
import {
  getZine,
  saveZine,
  toPublicZine,
  verifyEditKey,
} from "@/lib/storage/zine-store";
import { validateZine, normalizePageOrder } from "@/lib/zine/validation";
import type { Zine } from "@/lib/zine/types";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const zine = await getZine(id);
  if (!zine) return jsonError("Zine not found", 404);
  return NextResponse.json({ zine: toPublicZine(zine) });
}

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const existing = await getZine(id);
  if (!existing) return jsonError("Zine not found", 404);

  const key = getEditKey(request);
  if (!verifyEditKey(existing, key)) {
    return jsonError("Invalid edit key", 403, "FORBIDDEN");
  }

  let body: Partial<Zine>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body", 400);
  }

  const updated: Zine = {
    ...existing,
    title: body.title ?? existing.title,
    pages: normalizePageOrder(body.pages ?? existing.pages),
    updatedAt: new Date().toISOString(),
  };

  const validation = validateZine(updated);
  if (!validation.ok) {
    return jsonError(validation.error, 400);
  }

  await saveZine(updated);
  return NextResponse.json({ zine: toPublicZine(updated) });
}
