"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Check, Trash2, X } from "lucide-react";
import { backdrop, drawerPanel } from "@/lib/motion";
import { useModal } from "@/lib/useModal";

/** Delete button that asks for a second click within 4 s. */
export function ConfirmDelete({ onConfirm, label, disabled }: { onConfirm: () => void; label: string; disabled?: boolean }) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      disabled={disabled}
      className={`admin-icon-btn admin-danger${armed ? " is-armed" : ""}`}
      aria-label={armed ? `Confirmer la suppression de ${label}` : `Supprimer ${label}`}
      title={armed ? "Cliquez encore pour confirmer" : "Supprimer"}
      onClick={() => {
        if (armed) { clearTimeout(timer.current); setArmed(false); onConfirm(); return; }
        setArmed(true);
        timer.current = setTimeout(() => setArmed(false), 4000);
      }}
    >
      {armed ? <><Check size={16} /><span>Confirmer</span></> : <Trash2 size={16} />}
    </button>
  );
}

/** Slide-in editing panel (same motion and look as the menu's selection drawer). */
export function EditPanel({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useModal<HTMLElement>(open, onClose);
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div className="dialog-backdrop dialog-backdrop--drawer" variants={backdrop} initial="hidden" animate="show" exit="exit" onClick={onClose}>
            <motion.aside
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-panel-title"
              tabIndex={-1}
              className="selection-drawer admin-panel"
              variants={drawerPanel}
              onClick={(e) => e.stopPropagation()}
            >
              <header className="selection-head">
                <h2 id="edit-panel-title" className="h3" style={{ margin: 0 }}>{title}</h2>
                <button type="button" className="dialog-close dialog-close--static" aria-label="Fermer" onClick={onClose}><X size={20} /></button>
              </header>
              {children}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export type Toast = { ok: boolean; message: string } | null;

/** Bottom notification; disappears after 4 s. */
export function ToastView({ toast, onDone }: { toast: Toast; onDone: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDone, 4000);
    return () => clearTimeout(t);
  }, [toast, onDone]);
  return (
    <div className="admin-toast-region" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.p
            key={toast.message}
            className={`admin-toast${toast.ok ? "" : " admin-toast--error"}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
          >
            {toast.message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
