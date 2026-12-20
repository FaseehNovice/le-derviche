"use client";

import { startTransition, useActionState, useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Search, Star } from "lucide-react";
import { categoryById, formatPrice, imageFor, searchMenu, type MenuData, type MenuItem } from "@/data/menu";
import { deleteProduct, saveProduct, type ActionResult } from "@/app/admin/actions";
import { ImagePicker } from "./ImagePicker";
import { ConfirmDelete, EditPanel, ToastView, type Toast } from "./ui";

type Editing = { mode: "new"; category?: string } | { mode: "edit"; item: MenuItem } | null;

export function ProductsManager({ data }: { data: MenuData }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [pending, startTransition] = useTransition();
  const clearToast = useCallback(() => setToast(null), []);

  const results = useMemo(() => searchMenu(data, query, cat || undefined), [data, query, cat]);
  const missingPrice = data.items.filter((m) => m.price === null).length;

  const onSaved = useCallback((r: ActionResult) => {
    if (!r?.ok) return; // errors are shown inside the form
    setToast(r);
    setEditing(null);
    router.refresh();
  }, [router]);

  const remove = (item: MenuItem) => startTransition(async () => {
    const r = await deleteProduct(item.id);
    if (r) setToast(r);
    router.refresh();
  });

  return (
    <>
      <div className="admin-head">
        <div>
          <p className="eyebrow">Carte</p>
          <h1 className="h2" style={{ margin: 0 }}>Plats</h1>
          <p className="body-muted admin-sub">
            {data.items.length} plats · {data.categories.length} catégories
            {missingPrice > 0 && <> · <strong className="admin-warn">{missingPrice} sans prix</strong></>}
          </p>
        </div>
        <button type="button" className="button" onClick={() => setEditing({ mode: "new", category: cat || undefined })}>
          <Plus size={16} aria-hidden="true" /> Nouveau plat
        </button>
      </div>

      <div className="admin-toolbar">
        <label className="menu-search">
          <span className="sr-only">Rechercher</span>
          <Search size={18} aria-hidden="true" className="menu-search-icon" />
          <input className="filter-input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un plat…" />
        </label>
        <label className="admin-select">
          <span className="sr-only">Catégorie</span>
          <select className="filter-input" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Toutes les catégories</option>
            {data.categories.map((c) => (
              <option key={c.id} value={c.id}>{c.labelFr} ({data.items.filter((m) => m.category === c.id).length})</option>
            ))}
          </select>
        </label>
      </div>

      {results.length ? (
        <ul className="admin-list" role="list" aria-busy={pending}>
          {results.map((item) => {
            const photo = imageFor(item, data.categories);
            return (
              <li key={item.id} className="admin-row">
                <button type="button" className="admin-row-main" onClick={() => setEditing({ mode: "edit", item })}>
                  <span className={`dish-thumb dish-thumb--sm${item.image ? "" : " is-fallback"}`}>
                    <img src={photo.src} alt="" loading="lazy" />
                  </span>
                  <span className="admin-row-text">
                    <span className="dish-name dish-name--sm">
                      {item.name}
                      {item.featured && <Star size={14} className="admin-star" aria-label="Plat signature" />}
                    </span>
                    <span className="body-muted admin-row-meta">
                      {categoryById(data.categories, item.category)?.labelFr ?? "Sans catégorie"}
                      {item.nameEn && item.nameEn !== item.name && <> · {item.nameEn}</>}
                      {item.vegetarian && <> · Végétarien</>}
                    </span>
                  </span>
                  <span className={`admin-row-price${item.price === null ? " is-missing" : ""}`}>{formatPrice(item.price)}</span>
                </button>
                <div className="admin-row-actions">
                  <button type="button" className="admin-icon-btn" aria-label={`Modifier ${item.name}`} title="Modifier" onClick={() => setEditing({ mode: "edit", item })}><Pencil size={16} /></button>
                  <ConfirmDelete label={item.name} disabled={pending} onConfirm={() => remove(item)} />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="menu-empty">
          <p className="h3">Aucun plat trouvé.</p>
          <button type="button" className="button button-muted" onClick={() => { setQuery(""); setCat(""); }}>Tout afficher</button>
        </div>
      )}

      <EditPanel open={!!editing} title={editing?.mode === "edit" ? "Modifier le plat" : "Nouveau plat"} onClose={() => setEditing(null)}>
        {editing && (
          <ProductForm
            key={editing.mode === "edit" ? editing.item.id : "new"}
            data={data}
            item={editing.mode === "edit" ? editing.item : null}
            defaultCategory={editing.mode === "new" ? editing.category : undefined}
            onSaved={onSaved}
            onCancel={() => setEditing(null)}
          />
        )}
      </EditPanel>
      <ToastView toast={toast} onDone={clearToast} />
    </>
  );
}

function ProductForm({ data, item, defaultCategory, onSaved, onCancel }: {
  data: MenuData; item: MenuItem | null; defaultCategory?: string; onSaved: (r: ActionResult) => void; onCancel: () => void;
}) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [imageBusy, setImageBusy] = useState(false);
  const [category, setCategory] = useState(item?.category ?? defaultCategory ?? data.categories[0]?.id ?? "");

  useEffect(() => { if (state) onSaved(state); }, [state, onSaved]);

  const fallback = data.categories.find((c) => c.id === category)?.image;
  const veg = item?.vegetarian === true ? "yes" : item?.vegetarian === false ? "no" : "";

  return (
    <form onSubmit={(e) => submitKeepingFields(e, action)} className="admin-form admin-panel-body">
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <label className="admin-field">
        <span>Nom (français) *</span>
        <input className="filter-input" name="name" defaultValue={item?.name} required maxLength={120} data-autofocus placeholder="ex. Poulet Tikka Masala" />
      </label>
      <label className="admin-field">
        <span>Nom en anglais</span>
        <input className="filter-input" name="nameEn" defaultValue={item?.nameEn} maxLength={120} placeholder="ex. Chicken Tikka Masala" />
      </label>
      <div className="admin-grid-2">
        <label className="admin-field">
          <span>Catégorie *</span>
          <select className="filter-input" name="category" value={category} onChange={(e) => setCategory(e.target.value)} required>
            {data.categories.map((c) => <option key={c.id} value={c.id}>{c.labelFr}</option>)}
          </select>
        </label>
        <label className="admin-field">
          <span>Prix (€)</span>
          <input className="filter-input" name="price" inputMode="decimal" defaultValue={item?.price != null ? item.price.toFixed(2).replace(".", ",") : ""} placeholder="vide = à confirmer" pattern="[0-9]+([.,][0-9]{1,2})?" title="Un nombre, par exemple 12,50" />
        </label>
      </div>
      <label className="admin-field">
        <span>Description</span>
        <textarea className="filter-input" name="description" defaultValue={item?.description ?? ""} rows={3} maxLength={600} placeholder="Ingrédients, préparation… (facultatif)" />
      </label>
      <div className="admin-grid-2">
        <label className="admin-field">
          <span>Végétarien</span>
          <select className="filter-input" name="vegetarian" defaultValue={veg}>
            <option value="">Non précisé</option>
            <option value="yes">Oui</option>
            <option value="no">Non</option>
          </select>
        </label>
        <label className="admin-check admin-check--field">
          <input type="checkbox" name="featured" defaultChecked={item?.featured} />
          <span>Plat signature<small>Affiché sur la page d’accueil (8 au maximum, 4 par ligne)</small></span>
        </label>
      </div>

      <ImagePicker current={item?.image ?? null} fallback={fallback} removable onBusyChange={setImageBusy} />
      <label className="admin-check">
        <input type="checkbox" name="ownPhoto" defaultChecked={item?.imageKind === "restaurant"} />
        <span>C’est une vraie photo du restaurant<small>Sinon, la mention « Photo d’illustration » est affichée.</small></span>
      </label>

      <div className="admin-form-actions">
        {state && !state.ok && <p className="admin-alert admin-alert--error admin-form-error" role="alert">{state.message}</p>}
        <button type="button" className="button button-muted" onClick={onCancel}>Annuler</button>
        <button type="submit" className="button" disabled={pending || imageBusy}>{pending ? "Enregistrement…" : item ? "Enregistrer" : "Ajouter le plat"}</button>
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
