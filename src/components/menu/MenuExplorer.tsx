"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Check, Plus, Search, ShoppingBag, X } from "lucide-react";
import { categoryById, formatPrice, imageFor, searchMenu, type Category, type MenuData, type MenuItem } from "@/data/menu";
import { fadeIn, spring } from "@/lib/motion";
import { DishDialog } from "./DishDialog";
import { SelectionDrawer } from "./SelectionDrawer";

type Filter = "all" | string;
export type Selection = Record<string, number>;

const STORAGE_KEY = "lederviche:selection";

export function MenuExplorer({ data }: { data: MenuData }) {
  const { categories } = data;
  const byId = useMemo(() => new Map(data.items.map((m) => [m.id, m])), [data.items]);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const loaded = useRef(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);

  /* ---------- derived data ---------- */
  const results = useMemo(() => searchMenu(data, query, filter === "all" ? undefined : filter), [data, query, filter]);
  const countsForQuery = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of searchMenu(data, query)) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return counts;
  }, [data, query]);
  const totalForQuery = useMemo(() => [...countsForQuery.values()].reduce((a, b) => a + b, 0), [countsForQuery]);
  const groups = useMemo(
    () => categories.map((cat) => ({ cat, items: results.filter((i) => i.category === cat.id) })).filter((g) => g.items.length),
    [categories, results],
  );
  const ordered = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const selectionCount = Object.values(selection).reduce((a, b) => a + b, 0);

  /* ---------- selection persistence ---------- */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Selection;
        setSelection(Object.fromEntries(Object.entries(parsed).filter(([id, n]) => byId.has(id) && n > 0)));
      }
    } catch { /* ignore corrupt storage */ }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(selection)); } catch { /* storage unavailable */ }
  }, [selection]);

  const setQty = useCallback((id: string, qty: number) => {
    setSelection((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(qty, 20);
      return next;
    });
  }, []);

  /* ---------- deep links: /menu#dish-id opens that dish ---------- */
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (byId.has(id)) setOpenId(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const openDish = useCallback((id: string) => {
    setOpenId(id);
    window.history.replaceState(null, "", `#${id}`);
  }, []);
  const closeDish = useCallback(() => {
    const id = openId;
    setOpenId(null);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    if (id) requestAnimationFrame(() => document.getElementById(`dish-${id}`)?.scrollIntoView({ block: "nearest" }));
  }, [openId]);

  /* ---------- keyboard: "/" focuses search ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !openId && !drawerOpen && !/INPUT|TEXTAREA|SELECT/.test(t.tagName)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openId, drawerOpen]);

  /* ---------- category switching ---------- */
  const chooseFilter = (next: Filter) => {
    setFilter(next);
    // Bring the active chip into view on small screens.
    requestAnimationFrame(() => {
      chipsRef.current?.querySelector<HTMLElement>(`[data-filter="${next}"]`)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      // If the toolbar is stuck, jump back to the top of the results.
      const bar = toolbarRef.current;
      if (bar && bar.getBoundingClientRect().top <= parseFloat(getComputedStyle(bar).top) + 1) {
        const y = bar.parentElement!.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    });
  };

  const reset = () => { setQuery(""); setFilter("all"); searchRef.current?.focus(); };

  const filterButton = (id: Filter, label: string, count: number) => {
    const active = filter === id;
    return (
      <button
        key={id}
        data-filter={id}
        className="button button-filter"
        type="button"
        aria-pressed={active}
        disabled={!active && count === 0}
        onClick={() => chooseFilter(id)}
      >
        {active && <motion.span className="menu-filter-active-ink" layoutId="menu-filter-active" transition={spring} />}
        <span className="menu-filter-label">{label}<span className="menu-filter-count">{count}</span></span>
      </button>
    );
  };

  const summary = query.trim()
    ? `${results.length} résultat${results.length > 1 ? "s" : ""} pour « ${query.trim()} »`
    : `${results.length} plat${results.length > 1 ? "s" : ""}`;

  const openItem = openId ? byId.get(openId) ?? null : null;
  const openIndex = openItem ? ordered.findIndex((m) => m.id === openItem.id) : -1;
  const list = openIndex === -1 && openItem ? [openItem] : ordered;
  const index = Math.max(0, openIndex);

  return (
    <MotionConfig reducedMotion="user">
      <section className="container menu-explorer" aria-label="Carte">
        <div className="menu-toolbar" ref={toolbarRef}>
          <div className="menu-search-row">
            <label className="menu-search">
              <span className="sr-only">Rechercher un plat</span>
              <Search size={18} aria-hidden="true" className="menu-search-icon" />
              <input
                ref={searchRef}
                className="filter-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Escape" && query) { e.preventDefault(); setQuery(""); } }}
                placeholder="Rechercher un plat, ex. biryani, naan…"
                autoComplete="off"
              />
              {query && (
                <button type="button" className="menu-search-clear" aria-label="Effacer la recherche" onClick={() => { setQuery(""); searchRef.current?.focus(); }}>
                  <X size={16} />
                </button>
              )}
            </label>
            <p className="menu-summary body-muted" aria-live="polite">{summary}</p>
          </div>
          <div className="menu-filters" role="group" aria-label="Catégories du menu" ref={chipsRef}>
            {filterButton("all", "Tout", totalForQuery)}
            {categories
              .filter((cat) => filter === cat.id || countsForQuery.has(cat.id))
              .map((cat) => filterButton(cat.id, cat.labelFr, countsForQuery.get(cat.id) ?? 0))}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={filter} variants={fadeIn} initial="hidden" animate="show" exit="exit">
            {groups.length ? (
              groups.map(({ cat, items }) => (
                <section key={cat.id} className="menu-group" aria-labelledby={`group-${cat.id}`}>
                  <header className="menu-group-head">
                    <h2 id={`group-${cat.id}`} className="h3">{cat.labelFr}</h2>
                    <span className="menu-group-line" aria-hidden="true" />
                    <span className="body-muted menu-group-count">{items.length} plat{items.length > 1 ? "s" : ""}</span>
                  </header>
                  <ul className="menu-list" role="list">
                    {items.map((item) => (
                      <DishRow key={item.id} item={item} categories={categories} qty={selection[item.id] ?? 0} onOpen={openDish} onQty={setQty} />
                    ))}
                  </ul>
                </section>
              ))
            ) : (
              <div className="menu-empty">
                <p className="h3">Aucun plat trouvé.</p>
                <p className="body-muted">Aucun plat ne correspond à « {query.trim()} ». Essayez un autre mot, par exemple « poulet » ou « naan ».</p>
                <button type="button" className="button button-muted" onClick={reset}>Afficher toute la carte</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <p className="menu-footnote body-muted">
          Photos d’illustration. La carte, les prix et les allergènes sont à confirmer auprès du restaurant.
        </p>
      </section>

      <AnimatePresence>
        {selectionCount > 0 && !drawerOpen && (
          <motion.button
            type="button"
            className="selection-fab button"
            onClick={() => setDrawerOpen(true)}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={spring}
          >
            <ShoppingBag size={18} aria-hidden="true" />
            <span className="selection-fab-label">Ma sélection</span>
            <span className="selection-fab-count" aria-label={`${selectionCount} plats`}>{selectionCount}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <DishDialog
        item={openItem}
        categories={categories}
        list={list}
        index={index}
        qty={openItem ? selection[openItem.id] ?? 0 : 0}
        onQty={setQty}
        onNavigate={(id) => openDish(id)}
        onClose={closeDish}
      />
      <SelectionDrawer
        open={drawerOpen}
        data={data}
        selection={selection}
        onQty={setQty}
        onClear={() => setSelection({})}
        onOpenDish={(id) => { setDrawerOpen(false); openDish(id); }}
        onClose={() => setDrawerOpen(false)}
      />
    </MotionConfig>
  );
}

function DishRow({ item, categories, qty, onOpen, onQty }: { item: MenuItem; categories: Category[]; qty: number; onOpen: (id: string) => void; onQty: (id: string, qty: number) => void }) {
  const photo = imageFor(item, categories);
  const cat = categoryById(categories, item.category);
  return (
    <li id={`dish-${item.id}`} className="dish-row">
      <button type="button" className="dish-row-main" onClick={() => onOpen(item.id)} aria-haspopup="dialog">
        <span className="dish-thumb">
          <Image src={photo.src} alt="" width={77} height={77} sizes="77px" />
        </span>
        <span className="dish-row-copy">
          <span className="dish-name">{item.name}</span>
          {item.nameEn && item.nameEn !== item.name && <span className="dish-name-en body-muted">{item.nameEn}</span>}
          <span className="dish-meta">
            <span className="dish-price">{formatPrice(item.price)}</span>
            {item.vegetarian && <span className="dish-badge">Végétarien</span>}
            {cat && <span className="sr-only">, {cat.labelFr}</span>}
          </span>
        </span>
      </button>
      <button
        type="button"
        className={`dish-add${qty ? " is-added" : ""}`}
        onClick={() => onQty(item.id, qty + 1)}
        aria-label={qty ? `Ajouter un autre ${item.name} (${qty} dans la sélection)` : `Ajouter ${item.name} à ma sélection`}
      >
        {qty ? <><Check size={14} aria-hidden="true" /><span>{qty}</span></> : <Plus size={18} aria-hidden="true" />}
      </button>
    </li>
  );
}
