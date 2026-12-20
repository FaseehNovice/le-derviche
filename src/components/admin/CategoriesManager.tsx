"use client";

import { startTransition, useActionState, useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowDown, ArrowUp, Pencil, Plus } from "lucide-react";
import type { Category, MenuData } from "@/data/menu";
import { deleteCategory, moveCategory, saveCategory, type ActionResult } from "@/app/admin/actions";
import { ImagePicker } from "./ImagePicker";
import { ConfirmDelete, EditPanel, ToastView, type Toast } from "./ui";

type Editing = { mode: "new" } | { mode: "edit"; cat: Category } | null;

export function CategoriesManager({ data }: { data: MenuData }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Editing>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [pending, startTransition] = useTransition();
  const clearToast = useCallback(() => setToast(null), []);
  const count = (id: string) => data.items.filter((m) => m.category === id).length;

  const run = (fn: () => Promise<ActionResult>) => startTransition(async () => {
    const r = await fn();
    if (r && (!r.ok || r.message !== "Ordre mis à jour.")) setToast(r);
    router.refresh();
  });

  const onSaved = useCallback((r: ActionResult) => {
    if (!r?.ok) return;
    setToast(r);
    setEditing(null);
    router.refresh();
  }, [router]);

  return (
    <>
      <div className="admin-head">
        <div>
          <p className="eyebrow">Carte</p>
          <h1 className="h2" style={{ margin: 0 }}>Catégories</h1>
          <p className="body-muted admin-sub">L’ordre ci-dessous est celui de la carte en ligne.</p>
        </div>
        <button type="button" className="button" onClick={() => setEditing({ mode: "new" })}>
          <Plus size={16} aria-hidden="true" /> Nouvelle catégorie
        </button>
      </div>

      <ul className="admin-list" role="list" aria-busy={pending}>
        {data.categories.map((cat, i) => {
          const n = count(cat.id);
          return (
            <li key={cat.id} className="admin-row">
              <button type="button" className="admin-row-main" onClick={() => setEditing({ mode: "edit", cat })}>
                <span className="dish-thumb dish-thumb--sm"><img src={cat.image} alt="" loading="lazy" /></span>
                <span className="admin-row-text">
                  <span className="dish-name dish-name--sm">{cat.labelFr}</span>
                  <span className="body-muted admin-row-meta">{cat.label !== cat.labelFr && <>{cat.label} · </>}{n} plat{n > 1 ? "s" : ""}</span>
                </span>
              </button>
              <div className="admin-row-actions">
                <button type="button" className="admin-icon-btn" disabled={pending || i === 0} aria-label={`Monter ${cat.labelFr}`} title="Monter" onClick={() => run(() => moveCategory(cat.id, -1))}><ArrowUp size={16} /></button>
                <button type="button" className="admin-icon-btn" disabled={pending || i === data.categories.length - 1} aria-label={`Descendre ${cat.labelFr}`} title="Descendre" onClick={() => run(() => moveCategory(cat.id, 1))}><ArrowDown size={16} /></button>
                <button type="button" className="admin-icon-btn" aria-label={`Modifier ${cat.labelFr}`} title="Modifier" onClick={() => setEditing({ mode: "edit", cat })}><Pencil size={16} /></button>
                <ConfirmDelete label={cat.labelFr} disabled={pending} onConfirm={() => run(() => deleteCategory(cat.id))} />
              </div>
            </li>
          );
        })}
      </ul>

      <EditPanel open={!!editing} title={editing?.mode === "edit" ? "Modifier la catégorie" : "Nouvelle catégorie"} onClose={() => setEditing(null)}>
        {editing && (
          <CategoryForm key={editing.mode === "edit" ? editing.cat.id : "new"} cat={editing.mode === "edit" ? editing.cat : null} itemCount={editing.mode === "edit" ? count(editing.cat.id) : 0} onSaved={onSaved} onCancel={() => setEditing(null)} />
        )}
      </EditPanel>
      <ToastView toast={toast} onDone={clearToast} />
    </>
  );
}

function CategoryForm({ cat, itemCount, onSaved, onCancel }: { cat: Category | null; itemCount: number; onSaved: (r: ActionResult) => void; onCancel: () => void }) {
  const [state, action, pending] = useActionState(saveCategory, null);
  const [imageBusy, setImageBusy] = useState(false);
  useEffect(() => { if (state) onSaved(state); }, [state, onSaved]);

  return (
    <form onSubmit={(e) => submitKeepingFields(e, action)} className="admin-form admin-panel-body">
      <input type="hidden" name="id" value={cat?.id ?? ""} />
      <label className="admin-field">
        <span>Nom (français) *</span>
        <input className="filter-input" name="labelFr" defaultValue={cat?.labelFr} required maxLength={60} data-autofocus placeholder="ex. Boissons" />
      </label>
      <label className="admin-field">
        <span>Nom en anglais</span>
        <input className="filter-input" name="label" defaultValue={cat?.label} maxLength={60} placeholder="ex. Drinks" />
      </label>
      <ImagePicker current={cat?.image ?? null} onBusyChange={setImageBusy} />
      <p className="admin-hint" style={{ marginTop: "-.5rem" }}>Cette photo est utilisée pour les plats de la catégorie qui n’ont pas leur propre photo.</p>
      <label className="admin-check">
        <input type="checkbox" name="ownPhoto" defaultChecked={cat?.imageKind === "restaurant"} />
        <span>C’est une vraie photo du restaurant<small>Sinon, la mention « Photo d’illustration » est affichée.</small></span>
      </label>
      {cat && itemCount > 0 && (
        <p className="body-muted admin-hint">{itemCount} plat{itemCount > 1 ? "s" : ""} dans cette catégorie · <Link href="/admin" className="admin-link-muted">voir les plats</Link></p>
      )}
      <div className="admin-form-actions">
        {state && !state.ok && <p className="admin-alert admin-alert--error admin-form-error" role="alert">{state.message}</p>}
        <button type="button" className="button button-muted" onClick={onCancel}>Annuler</button>
        <button type="submit" className="button" disabled={pending || imageBusy}>{pending ? "Enregistrement…" : cat ? "Enregistrer" : "Ajouter la catégorie"}</button>
      </div>
    </form>
  );
}

/**
 * React 19 clears a form after a server action even when it returns an error.
 * Submitting this way keeps what the user typed (and the chosen photo) on error.
 */
function submitKeepingFields(e: React.FormEvent<HTMLFormElement>, action: (fd: FormData) => void) {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  startTransition(() => action(fd));
}
