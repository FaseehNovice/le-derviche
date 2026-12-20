"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { SESSION_COOKIE, SESSION_DAYS, adminConfigured, checkPassword, createSessionToken, verifySessionToken } from "@/lib/auth";
import { deleteImage, getMenuData, saveMenuData, uploadImage } from "@/lib/store";
import { normalize, type Category, type ImageKind, type MenuItem } from "@/data/menu";

export type ActionResult = { ok: boolean; message: string; id?: string } | null;

/* ---------------- session ---------------- */
async function requireAdmin() {
  const jar = await cookies();
  if (!(await verifySessionToken(jar.get(SESSION_COOKIE)?.value))) redirect("/admin/login");
}

export async function login(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  if (!adminConfigured()) return { ok: false, message: "ADMIN_PASSWORD n’est pas défini sur le serveur." };
  const ok = await checkPassword(String(form.get("password") ?? ""));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return { ok: false, message: "Mot de passe incorrect." };
  }
  const token = await createSessionToken();
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token!, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 24 * 3600,
  });
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* ---------------- helpers ---------------- */
const slug = (s: string) => normalize(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "item";
const uniqueId = (base: string, taken: Set<string>) => {
  let id = base, n = 2;
  while (taken.has(id)) id = `${base}-${n++}`;
  return id;
};
const text = (form: FormData, key: string, max = 200) => String(form.get(key) ?? "").trim().slice(0, max);
const fileOf = (form: FormData, key: string) => {
  const f = form.get(key);
  return f instanceof File && f.size > 0 ? f : null;
};
const publish = () => revalidatePath("/", "layout");
const fail = (e: unknown): ActionResult => ({ ok: false, message: e instanceof Error ? e.message : "Erreur inattendue." });

function parsePrice(raw: string): number | null | "invalid" {
  if (!raw) return null;
  const n = Number(raw.replace(/\s|€/g, "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > 10000) return "invalid";
  return Math.round(n * 100) / 100;
}

/* ---------------- products ---------------- */
export async function saveProduct(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const data = await getMenuData();
    const id = text(form, "id");
    const name = text(form, "name", 120);
    const category = text(form, "category");
    const price = parsePrice(text(form, "price", 20));
    if (!name) return { ok: false, message: "Le nom du plat est obligatoire." };
    if (!data.categories.some((c) => c.id === category)) return { ok: false, message: "Choisissez une catégorie." };
    if (price === "invalid") return { ok: false, message: "Prix invalide : utilisez un nombre, par exemple 12,50." };

    const existing = id ? data.items.find((m) => m.id === id) : undefined;
    if (id && !existing) return { ok: false, message: "Ce plat n’existe plus." };

    let image = existing?.image ?? null;
    let imageKind: ImageKind | null = existing?.imageKind ?? null;
    const upload = fileOf(form, "image");
    if (upload) {
      const url = await uploadImage(upload);
      if (existing?.image) await deleteImage(existing.image);
      image = url;
    } else if (form.get("removeImage") === "on") {
      await deleteImage(image);
      image = null;
    }
    if (image) imageKind = form.get("ownPhoto") === "on" ? "restaurant" : "generic";
    else imageKind = null;

    const veg = text(form, "vegetarian");
    const item: MenuItem = {
      id: existing?.id ?? uniqueId(slug(`${category}-${name}`), new Set(data.items.map((m) => m.id))),
      category,
      name,
      nameEn: text(form, "nameEn", 120) || undefined,
      description: text(form, "description", 600) || null,
      price,
      vegetarian: veg === "yes" ? true : veg === "no" ? false : null,
      spice: existing?.spice ?? null,
      image,
      imageKind,
      verified: true,
      featured: form.get("featured") === "on",
    };
    data.items = existing ? data.items.map((m) => (m.id === item.id ? item : m)) : [...data.items, item];
    await saveMenuData(data);
    publish();
    return { ok: true, message: existing ? "Plat enregistré avec succès." : "Plat ajouté avec succès.", id: item.id };
  } catch (e) { return fail(e); }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const data = await getMenuData();
    const item = data.items.find((m) => m.id === id);
    if (!item) return { ok: false, message: "Ce plat n’existe plus." };
    data.items = data.items.filter((m) => m.id !== id);
    await saveMenuData(data);
    await deleteImage(item.image);
    publish();
    return { ok: true, message: `« ${item.name} » supprimé.` };
  } catch (e) { return fail(e); }
}

/* ---------------- categories ---------------- */
export async function saveCategory(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const data = await getMenuData();
    const id = text(form, "id");
    const labelFr = text(form, "labelFr", 60);
    const label = text(form, "label", 60) || labelFr;
    if (!labelFr) return { ok: false, message: "Le nom de la catégorie est obligatoire." };
    const existing = id ? data.categories.find((c) => c.id === id) : undefined;
    if (id && !existing) return { ok: false, message: "Cette catégorie n’existe plus." };

    let image = existing?.image ?? "";
    let imageKind: ImageKind = existing?.imageKind ?? "generic";
    const upload = fileOf(form, "image");
    if (upload) {
      const url = await uploadImage(upload);
      if (existing?.image) await deleteImage(existing.image);
      image = url;
    }
    if (!image) return { ok: false, message: "Ajoutez une photo pour la catégorie." };
    if (upload || existing) imageKind = form.get("ownPhoto") === "on" ? "restaurant" : "generic";

    const cat: Category = {
      id: existing?.id ?? uniqueId(slug(labelFr), new Set(data.categories.map((c) => c.id))),
      label, labelFr, image, imageKind,
    };
    data.categories = existing ? data.categories.map((c) => (c.id === cat.id ? cat : c)) : [...data.categories, cat];
    await saveMenuData(data);
    publish();
    return { ok: true, message: existing ? "Catégorie enregistrée avec succès." : "Catégorie ajoutée avec succès.", id: cat.id };
  } catch (e) { return fail(e); }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const data = await getMenuData();
    const cat = data.categories.find((c) => c.id === id);
    if (!cat) return { ok: false, message: "Cette catégorie n’existe plus." };
    const count = data.items.filter((m) => m.category === id).length;
    if (count) return { ok: false, message: `« ${cat.labelFr} » contient encore ${count} plat${count > 1 ? "s" : ""}. Déplacez-les ou supprimez-les d’abord.` };
    data.categories = data.categories.filter((c) => c.id !== id);
    await saveMenuData(data);
    await deleteImage(cat.image);
    publish();
    return { ok: true, message: `Catégorie « ${cat.labelFr} » supprimée.` };
  } catch (e) { return fail(e); }
}

export async function moveCategory(id: string, direction: -1 | 1): Promise<ActionResult> {
  await requireAdmin();
  try {
    const data = await getMenuData();
    const i = data.categories.findIndex((c) => c.id === id);
    const j = i + direction;
    if (i < 0 || j < 0 || j >= data.categories.length) return null;
    [data.categories[i], data.categories[j]] = [data.categories[j], data.categories[i]];
    await saveMenuData(data);
    publish();
    return { ok: true, message: "Ordre mis à jour." };
  } catch (e) { return fail(e); }
}
