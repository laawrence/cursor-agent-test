import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { jsonError } from "@/lib/api";
import { generateEditSecret } from "@/lib/zine/defaults";
import { getZine, saveZine } from "@/lib/storage/zine-store";
import { copyImageUrl } from "@/lib/storage/blob-store";
import { editUrl, viewUrl } from "@/lib/urls";
import type { Zine, Region } from "@/lib/zine/types";

type RouteContext = { params: Promise<{ id: string }> };

async function cloneRegions(regions: Region[]): Promise<Region[]> {
  return Promise.all(
    regions.map(async (r) => {
      if (r.type !== "image" || !r.image?.url) return { ...r, id: nanoid(10) };
      try {
        const newUrl = await copyImageUrl(r.image.url);
        return {
          ...r,
          id: nanoid(10),
          image: { ...r.image, url: newUrl },
        };
      } catch {
        return { ...r, id: nanoid(10), image: { ...r.image, url: "" } };
      }
    }),
  );
}

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const source = await getZine(id);
  if (!source) return jsonError("Zine not found", 404);

  const now = new Date().toISOString();
  const newId = nanoid(12);
  const pages = await Promise.all(
    source.pages.map(async (page) => ({
      ...page,
      id: nanoid(10),
      regions: await cloneRegions(page.regions),
    })),
  );

  const remixed: Zine = {
    id: newId,
    editSecret: generateEditSecret(),
    title: source.title ? `${source.title} (remix)` : "Remixed zine",
    pages,
    createdAt: now,
    updatedAt: now,
  };

  await saveZine(remixed);

  return NextResponse.json({
    zineId: remixed.id,
    editSecret: remixed.editSecret,
    viewUrl: viewUrl(remixed.id),
    editUrl: editUrl(remixed.id, remixed.editSecret),
  });
}
