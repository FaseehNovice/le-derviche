"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Bike, Minus, Phone, Plus, Trash2, X } from "lucide-react";
import { formatPrice, imageFor, type MenuData } from "@/data/menu";
import { restaurant } from "@/data/restaurant";
import { backdrop, drawerPanel } from "@/lib/motion";
import { useModal } from "@/lib/useModal";
import type { Selection } from "./MenuExplorer";

interface Props {
  open: boolean;
  data: MenuData;
  selection: Selection;
  onQty: (id: string, qty: number) => void;
  onClear: () => void;
  onOpenDish: (id: string) => void;
  onClose: () => void;
}

export function SelectionDrawer({ open, data, selection, onQty, onClear, onOpenDish, onClose }: Props) {
  const panelRef = useModal<HTMLElement>(open, onClose);
  const lines = data.items.filter((m) => selection[m.id]).map((item) => ({ item, qty: selection[item.id] }));
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const allPriced = lines.length > 0 && lines.every((l) => l.item.price !== null);
  const total = allPriced ? lines.reduce((a, l) => a + l.qty * (l.item.price ?? 0), 0) : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="dialog-backdrop dialog-backdrop--drawer" variants={backdrop} initial="hidden" animate="show" exit="exit" onClick={onClose}>
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="selection-title"
            tabIndex={-1}
            className="selection-drawer"
            variants={drawerPanel}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="selection-head">
              <div>
                <p className="eyebrow" style={{ marginBottom: ".5rem" }}>Votre commande</p>
                <h2 id="selection-title" className="h3" style={{ margin: 0 }}>Ma sélection <span className="body-muted">({count})</span></h2>
              </div>
              <button type="button" className="dialog-close dialog-close--static" aria-label="Fermer" onClick={onClose}><X size={20} /></button>
            </header>

            {lines.length ? (
              <ul className="selection-list" role="list">
                {lines.map(({ item, qty }) => (
                  <li key={item.id} className="selection-line">
                    <button type="button" className="selection-line-main" onClick={() => onOpenDish(item.id)}>
                      <span className="dish-thumb dish-thumb--sm"><Image src={imageFor(item, data.categories).src} alt="" width={56} height={56} sizes="56px" /></span>
                      <span>
                        <span className="dish-name dish-name--sm">{item.name}</span>
                        <span className="dish-price">{formatPrice(item.price)}</span>
                      </span>
                    </button>
                    <div className="qty-stepper qty-stepper--sm" role="group" aria-label={`Quantité de ${item.name}`}>
                      <button type="button" onClick={() => onQty(item.id, qty - 1)} aria-label={qty === 1 ? `Retirer ${item.name}` : "Retirer un"}>
                        {qty === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
                      </button>
                      <span>{qty}</span>
                      <button type="button" onClick={() => onQty(item.id, qty + 1)} aria-label="Ajouter un"><Plus size={14} /></button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="body-muted selection-empty">Votre sélection est vide. Ajoutez des plats depuis la carte avec le bouton +.</p>
            )}

            <footer className="selection-foot">
              <div className="selection-total">
                <span>Total</span>
                <span className="menu-price">{total === null ? "Prix à confirmer" : formatPrice(total)}</span>
              </div>
              <p className="body-muted selection-note">
                Cette sélection est un pense-bête enregistré sur votre appareil : elle n’envoie aucune commande. Montrez-la en salle, ou appelez le restaurant pour commander.
              </p>
              <div className="selection-actions">
                <a className="button" href={restaurant.phones.primary.href}><Phone size={16} aria-hidden="true" /> Appeler pour commander</a>
                <a className="button button-muted" href={restaurant.links.delivery} target="_blank" rel="noreferrer"><Bike size={16} aria-hidden="true" /> Commander sur Uber Eats</a>
                {lines.length > 0 && <button type="button" className="selection-clear" onClick={onClear}>Vider la sélection</button>}
              </div>
            </footer>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
