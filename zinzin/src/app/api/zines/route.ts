import { NextResponse } from "next/server";
import { createEmptyZine } from "@/lib/zine/defaults";
import { saveZine } from "@/lib/storage/zine-store";
import { editUrl, viewUrl } from "@/lib/urls";
import { toPublicZine } from "@/lib/storage/zine-store";

export async function POST() {
  const zine = createEmptyZine();
  await saveZine(zine);
  return NextResponse.json({
    zine: toPublicZine(zine),
    editSecret: zine.editSecret,
    viewUrl: viewUrl(zine.id),
    editUrl: editUrl(zine.id, zine.editSecret),
  });
}
