/**
 * Menu storage (server only).
 *
 * - Production: Vercel Blob. Vercel sets BLOB_STORE_ID (newer stores, signed in with the
 *   deployment's OIDC token) or BLOB_READ_WRITE_TOKEN (older stores) when a Blob store is
 *   connected to the project. The menu is one JSON file (menu/data-*.json);
 *   photos go to products/*. Works with private stores (photos are then served by
 *   src/app/media/[...path]/route.ts) and public ones; the mode is detected on first use.
 * - Development without a token: .data/menu.json and public/uploads/ on this computer.
 * - Nothing saved yet: the seed menu from src/data/menu.ts.
 */
import { cache } from "react";
import { randomUUID } from "node:crypto";
import { del, get, list, put, type PutBlobResult } from "@vercel/blob";
import { seedCategories, seedMenu, type MenuData } from "@/data/menu";

const useBlob = () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const canUseDisk = () => process.env.NODE_ENV !== "production";

export class StoreNotConfiguredError extends Error {
  constructor() {
    super("Le stockage n’est pas configuré : connectez un Blob store au projet Vercel (Storage → Blob).");
  }
}

export const storageMode = (): "blob" | "local" | "none" => (useBlob() ? "blob" : canUseDisk() ? "local" : "none");

/* ---------------- blob access mode ---------------- */
type Access = "public" | "private";
// Vercel creates new stores as private by default. Override with BLOB_ACCESS=public if needed;
// a wrong guess is corrected automatically on the first upload.
let access: Access = process.env.BLOB_ACCESS === "public" ? "public" : "private";

async function putBlob(pathname: string, body: Blob | string, contentType: string, addRandomSuffix: boolean): Promise<PutBlobResult> {
  try {
    return await put(pathname, body, { access, contentType, addRandomSuffix });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    const other: Access = access === "public" ? "private" : "public";
    if (!new RegExp(`${access} access on a ${other} store`, "i").test(msg)) throw e;
    access = other;
    return put(pathname, body, { access, contentType, addRandomSuffix });
  }
}

async function readBlobText(pathname: string): Promise<string> {
  let res = await get(pathname, { access, useCache: false }).catch(() => null);
  if (!res) {
    access = access === "public" ? "private" : "public";
    res = await get(pathname, { access, useCache: false });
  }
  if (!res || res.statusCode !== 200) throw new Error("Lecture du menu impossible.");
  return new Response(res.stream).text();
}

/** Streams a stored photo (used by /media/... for private stores). */
export async function readBlobImage(pathname: string) {
  const res = await get(pathname, { access: "private" }).catch(() => get(pathname, { access: "public" })).catch(() => null);
  return res && res.statusCode === 200 ? res : null;
}

/** Public address of an uploaded photo: the blob URL (public store) or our /media route (private store). */
const imageAddress = (blob: PutBlobResult) => (access === "public" ? blob.url : `/media/${blob.pathname}`);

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
    return JSON.parse(await readBlobText(latest.pathname)) as MenuData;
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
    const saved = await putBlob(`menu/data-${Date.now()}.json`, json, "application/json", true);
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
    return imageAddress(await putBlob(`products/${name}`, file, file.type, false));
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
    if (url.startsWith("/media/products/") && useBlob()) { await del(url.slice("/media/".length)); return; }
    if (url.startsWith("/uploads/") && canUseDisk()) {
      const fs = await import("node:fs/promises");
      const { path, uploadDir } = await localPaths();
      await fs.unlink(path.join(uploadDir, path.basename(url)));
    }
  } catch { /* already gone: nothing to do */ }
}
