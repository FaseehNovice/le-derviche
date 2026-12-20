/**
 * Menu storage (server only).
 *
 * - Production: Vercel Blob. Vercel sets BLOB_STORE_ID (newer stores, signed in with the
 *   deployment's OIDC token) or BLOB_READ_WRITE_TOKEN (older stores) when a Blob store is
 *   connected to the project. The menu is one JSON file (menu/data-*.json);
 *   photos go to products/*.
 * - Development without a token: .data/menu.json and public/uploads/ on this computer.
 * - Nothing saved yet: the seed menu from src/data/menu.ts.
 */
import { cache } from "react";
import { randomUUID } from "node:crypto";
import { del, list, put } from "@vercel/blob";
import { seedCategories, seedMenu, type MenuData } from "@/data/menu";

const useBlob = () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const canUseDisk = () => process.env.NODE_ENV !== "production";

export class StoreNotConfiguredError extends Error {
  constructor() {
    super("Le stockage n’est pas configuré : connectez un Blob store au projet Vercel (Storage → Blob).");
  }
}

export const storageMode = (): "blob" | "local" | "none" => (useBlob() ? "blob" : canUseDisk() ? "local" : "none");

const seed = (): MenuData => structuredClone({ categories: seedCategories, items: seedMenu });

/* ---------------- local (development) ---------------- */
async function localPaths() {
  const path = await import("node:path");
  const root = process.cwd();
  return { path, dataFile: path.join(root, ".data", "menu.json"), uploadDir: path.join(root, "public", "uploads") };
}

/* ---------------- read ---------------- */
async function readMenu(): Promise<MenuData> {
  if (useBlob()) {
    const { blobs } = await list({ prefix: "menu/data-" });
    if (!blobs.length) return seed();
    const latest = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))[0];
    // Each save has a new URL, so the CDN copy is never stale.
    const res = await fetch(latest.url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Lecture du menu impossible (${res.status})`);
    return (await res.json()) as MenuData;
  }
  if (canUseDisk()) {
    const fs = await import("node:fs/promises");
    const { dataFile } = await localPaths();
    try { return JSON.parse(await fs.readFile(dataFile, "utf8")) as MenuData; } catch { return seed(); }
  }
  return seed();
}

/** Current menu. Cached per request. */
export const getMenuData = cache(readMenu);

/* ---------------- write ---------------- */
export async function saveMenuData(data: MenuData): Promise<void> {
  const json = JSON.stringify(data, null, 2);
  if (useBlob()) {
    const saved = await put(`menu/data-${Date.now()}.json`, json, { access: "public", contentType: "application/json", addRandomSuffix: true });
    // Keep the 5 most recent versions as a safety net, delete older ones.
    const { blobs } = await list({ prefix: "menu/data-" });
    const old = blobs
      .filter((b) => b.url !== saved.url)
      .sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))
      .slice(4)
      .map((b) => b.url);
    if (old.length) await del(old);
    return;
  }
  if (canUseDisk()) {
    const fs = await import("node:fs/promises");
    const { path, dataFile } = await localPaths();
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, json, "utf8");
    return;
  }
  throw new StoreNotConfiguredError();
}

/* ---------------- images ---------------- */
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export async function uploadImage(file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Format d’image non accepté (JPEG, PNG, WebP ou AVIF).");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Image trop lourde (4 Mo maximum).");
  const name = `${randomUUID()}.${ext}`;
  if (useBlob()) {
    const { url } = await put(`products/${name}`, file, { access: "public", contentType: file.type, addRandomSuffix: false });
    return url;
  }
  if (canUseDisk()) {
    const fs = await import("node:fs/promises");
    const { path, uploadDir } = await localPaths();
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, name), Buffer.from(await file.arrayBuffer()));
    return `/uploads/${name}`;
  }
  throw new StoreNotConfiguredError();
}

/** Deletes a photo uploaded through the portal. Built-in /images/* files are never touched. */
export async function deleteImage(url: string | null | undefined): Promise<void> {
  if (!url) return;
  try {
    if (url.includes(".blob.vercel-storage.com/") && useBlob()) { await del(url); return; }
    if (url.startsWith("/uploads/") && canUseDisk()) {
      const fs = await import("node:fs/promises");
      const { path, uploadDir } = await localPaths();
      await fs.unlink(path.join(uploadDir, path.basename(url)));
    }
  } catch { /* already gone: nothing to do */ }
}
