import { NextResponse } from "next/server";
import { getEditKey, jsonError } from "@/lib/api";
import { getZine, verifyEditKey } from "@/lib/storage/zine-store";
import { uploadImage, fetchImageFromUrl } from "@/lib/storage/blob-store";
import { MAX_IMAGE_BYTES } from "@/lib/zine/types";

export async function POST(request: Request) {
  const key = getEditKey(request);
  const url = new URL(request.url);
  const zineId = url.searchParams.get("zineId");

  if (!zineId) return jsonError("zineId required", 400);
  if (!key) return jsonError("Edit key required", 403);

  const zine = await getZine(zineId);
  if (!zine) return jsonError("Zine not found", 404);
  if (!verifyEditKey(zine, key)) return jsonError("Invalid edit key", 403);

  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = await request.json();
    const imageUrl = body?.url as string | undefined;
    if (!imageUrl) return jsonError("url required", 400);
    try {
      const { buffer, contentType: ct } = await fetchImageFromUrl(imageUrl);
      const stored = await uploadImage(buffer, ct);
      return NextResponse.json({ url: stored });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Upload failed";
      return jsonError(msg, 400);
    }
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!file || !(file instanceof Blob)) {
    return jsonError("file required", 400);
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return jsonError("Image exceeds 5MB limit", 400);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const type = file.type || "image/jpeg";
  const stored = await uploadImage(buffer, type, file instanceof File ? file.name : undefined);
  return NextResponse.json({ url: stored });
}
