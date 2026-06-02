import { put, copy } from "@vercel/blob";
import { promises as fs } from "fs";
import path from "path";
import { nanoid } from "nanoid";

const UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");
const PUBLIC_UPLOAD = path.join(process.cwd(), "public", "uploads");

function useBlob(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function ensureDirs(): Promise<void> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.mkdir(PUBLIC_UPLOAD, { recursive: true });
}

export async function uploadImage(
  buffer: Buffer,
  contentType: string,
  filename?: string,
): Promise<string> {
  const ext = contentType.includes("png")
    ? "png"
    : contentType.includes("webp")
      ? "webp"
      : "jpg";
  const name = filename ?? `${nanoid(12)}.${ext}`;

  if (useBlob()) {
    const blob = await put(`zines/${name}`, buffer, {
      access: "public",
      contentType,
    });
    return blob.url;
  }

  await ensureDirs();
  const localName = `${nanoid(12)}-${name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
  const dest = path.join(PUBLIC_UPLOAD, localName);
  await fs.writeFile(dest, buffer);
  return `/uploads/${localName}`;
}

export async function copyImageUrl(url: string): Promise<string> {
  if (useBlob() && url.includes("blob.vercel-storage.com")) {
    const newBlob = await copy(url, `zines/remix-${nanoid(8)}`, { access: "public" });
    return newBlob.url;
  }

  if (url.startsWith("/uploads/")) {
    const filename = path.basename(url);
    const src = path.join(PUBLIC_UPLOAD, filename);
    const newName = `remix-${nanoid(8)}-${filename}`;
    const dest = path.join(PUBLIC_UPLOAD, newName);
    await fs.copyFile(src, dest);
    return `/uploads/${newName}`;
  }

  if (url.startsWith("http")) {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error("Failed to fetch image for remix");
    const contentType = res.headers.get("content-type") ?? "image/jpeg";
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 5 * 1024 * 1024) throw new Error("Image too large");
    return uploadImage(buf, contentType);
  }

  return url;
}

export async function fetchImageFromUrl(imageUrl: string): Promise<{ buffer: Buffer; contentType: string }> {
  const res = await fetch(imageUrl, {
    signal: AbortSignal.timeout(15000),
    headers: { "User-Agent": "Zinzin/1.0" },
  });
  if (!res.ok) throw new Error("Could not fetch image URL");
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) {
    throw new Error("URL does not point to an image");
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error("Image exceeds 5MB limit");
  }
  return { buffer, contentType };
}
