"use client";

import { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react";
import { categoryById, formatPrice, imageFor, type Category, type MenuItem } from "@/data/menu";
import { backdrop, dialogPanel } from "@/lib/motion";
import { useModal } from "@/lib/useModal";
import { PhotoTag } from "@/components/PhotoTag";

interface Props {
  item: MenuItem | null;
  categories: Category[];
  list: MenuItem[];
  index: number;
  qty: number;
  onQty: (id: string, qty: number) => void;
  onNavigate: (id: string) => void;
  onClose: () => void;
}

export function DishDialog({ item, categories, list, index, qty, onQty, onNavigate, onClose }: Props) {
  const panelRef = useModal<HTMLElement>(!!item, onClose);
  const prev = list.length > 1 ? list[(index - 1 + list.length) % list.length] : null;
  const next = list.length > 1 ? list[(index + 1) % list.length] : null;

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && prev) { e.preventDefault(); onNavigate(prev.id); }
      if (e.key === "ArrowRight" && next) { e.preventDefault(); onNavigate(next.id); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [item, prev, next, onNavigate]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div className="dialog-backdrop" variants={backdrop} initial="hidden" animate="show" exit="exit" onClick={onClose}>
          <motion.article
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dish-dialog-title"
            tabIndex={-1}
            className="card dish-dialog"
            variants={dialogPanel}
            onClick={(e) => e.stopPropagation()}
          >
            <DishBody item={item} categories={categories} qty={qty} onQty={onQty} onClose={onClose} />
            {list.length > 1 && (
              <footer className="dish-dialog-nav">
                <button type="button" className="dish-nav-btn" onClick={() => prev && onNavigate(prev.id)} aria-label={`Plat précédent : ${prev?.name}`}>
                  <ChevronLeft size={18} aria-hidden="true" /><span className="dish-nav-label">{prev?.name}</span>
                </button>
                <span className="body-muted dish-nav-pos">{index + 1} / {list.length}</span>
                <button type="button" className="dish-nav-btn dish-nav-btn--next" onClick={() => next && onNavigate(next.id)} aria-label={`Plat suivant : ${next?.name}`}>
                  <span className="dish-nav-label">{next?.name}</span><ChevronRight size={18} aria-hidden="true" />
                </button>
              </footer>
            )}
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DishBody({ item, categories, qty, onQty, onClose }: { item: MenuItem; categories: Category[]; qty: number; onQty: (id: string, qty: number) => void; onClose: () => void }) {
  const photo = imageFor(item, categories);
  const cat = categoryById(categories, item.category);
  return (
    <>
      <div className="dish-dialog-media image-wrap">
        <Image key={photo.src} src={photo.src} alt={photo.kind === "restaurant" ? item.name : `${item.name} (photo d’illustration)`} fill sizes="(max-width:640px) 100vw, 40rem" style={{ objectFit: "cover" }} />
        <PhotoTag kind={photo.kind} />
        <button type="button" className="dialog-close" aria-label="Fermer" onClick={onClose}><X size={20} /></button>
      </div>
      <div className="dish-dialog-body">
        {cat && <p className="eyebrow">{cat.labelFr}</p>}
        <h2 id="dish-dialog-title" className="h2 dish-dialog-title">{item.name}</h2>
        {item.nameEn && item.nameEn !== item.name && <p className="body-muted dish-dialog-en">{item.nameEn}</p>}
        {item.description
          ? <p style={{ marginTop: "1rem" }}>{item.description}</p>
          : <p className="body-muted" style={{ marginTop: "1rem" }}>Description à confirmer auprès du restaurant.</p>}
        {item.vegetarian === true && <p className="dish-badge" style={{ marginTop: "1rem" }}>Végétarien</p>}
        <div className="dish-dialog-actions">
          <p className="menu-price dish-dialog-price">{formatPrice(item.price)}</p>
          {qty ? (
            <div className="qty-stepper" role="group" aria-label={`Quantité de ${item.name} dans ma sélection`}>
              <button type="button" onClick={() => onQty(item.id, qty - 1)} aria-label="Retirer un"><Minus size={16} /></button>
              <span aria-live="polite">{qty}</span>
              <button type="button" onClick={() => onQty(item.id, qty + 1)} aria-label="Ajouter un"><Plus size={16} /></button>
            </div>
          ) : (
            <button type="button" className="button" data-autofocus onClick={() => onQty(item.id, 1)}>
              <Plus size={16} aria-hidden="true" /> Ajouter à ma sélection
            </button>
          )}
        </div>
      </div>
    </>
  );
}
