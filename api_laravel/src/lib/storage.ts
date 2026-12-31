import fs from "fs/promises";
import path from "path";

const STORAGE_ROOT = path.join(process.cwd(), "storage", "app", "public");
const BASE_URL = process.env.APP_URL ?? "http://localhost:3000";

export function getStoragePath(relativePath: string): string {
  return path.join(STORAGE_ROOT, relativePath);
}

export async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

export async function saveFile(
  relativeDir: string,
  fileName: string,
  buffer: Buffer
): Promise<string> {
  const dir = path.join(STORAGE_ROOT, relativeDir);
  await ensureDir(dir);
  const relativePath = path.join(relativeDir, fileName).replace(/\\/g, "/");
  const fullPath = path.join(STORAGE_ROOT, relativePath);
  await fs.writeFile(fullPath, buffer);
  return relativePath;
}

export async function readFile(relativePath: string): Promise<Buffer> {
  return fs.readFile(getStoragePath(relativePath));
}

export async function deleteFile(relativePath: string): Promise<void> {
  try {
    await fs.unlink(getStoragePath(relativePath));
  } catch {
    // ignore missing file
  }
}

export function publicUrl(relativePath: string): string {
  const base = process.env.PUBLIC_BASE_URL ?? `${BASE_URL}/storage`;
  return `${base}/${relativePath.replace(/^\/+/, "")}`;
}

export function apiPublicUrl(relativePath: string): string {
  const base =
    process.env.API_PUBLIC_BASE_URL ?? "https://documentos.api.painel-telecom.com/public";
  return `${base}/storage/${relativePath.replace(/^\/+/, "")}`;
}

export async function fileExists(relativePath: string): Promise<boolean> {
  try {
    await fs.access(getStoragePath(relativePath));
    return true;
  } catch {
    return false;
  }
}
