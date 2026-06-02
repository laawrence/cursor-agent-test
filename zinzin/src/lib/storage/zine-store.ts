import { promises as fs } from "fs";
import path from "path";
import { kv } from "@vercel/kv";
import type { Zine } from "@/lib/zine/types";

const DATA_DIR = path.join(process.cwd(), ".data", "zines");
const KV_PREFIX = "zine:";

function useKv(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function filePath(id: string): string {
  return path.join(DATA_DIR, `${id}.json`);
}

export async function saveZine(zine: Zine): Promise<void> {
  if (useKv()) {
    await kv.set(`${KV_PREFIX}${zine.id}`, zine);
    return;
  }
  await ensureDataDir();
  await fs.writeFile(filePath(zine.id), JSON.stringify(zine, null, 2), "utf-8");
}

export async function getZine(id: string): Promise<Zine | null> {
  if (useKv()) {
    const data = await kv.get<Zine>(`${KV_PREFIX}${id}`);
    return data ?? null;
  }
  try {
    const raw = await fs.readFile(filePath(id), "utf-8");
    return JSON.parse(raw) as Zine;
  } catch {
    return null;
  }
}

export async function deleteZine(id: string): Promise<void> {
  if (useKv()) {
    await kv.del(`${KV_PREFIX}${id}`);
    return;
  }
  try {
    await fs.unlink(filePath(id));
  } catch {
    // ignore
  }
}

export function toPublicZine(zine: Zine): Omit<Zine, "editSecret"> {
  const { editSecret: _secret, ...rest } = zine;
  return rest;
}

export function verifyEditKey(zine: Zine, key: string | null): boolean {
  if (!key) return false;
  return zine.editSecret === key;
}
