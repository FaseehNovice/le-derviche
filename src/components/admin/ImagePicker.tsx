"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import { resizeImage } from "@/lib/resizeImage";

interface Props {
  /** Current saved image, if any. */
  current: string | null;
  /** Shown when there is no image (e.g. the category photo). */
  fallback?: string;
  /** Allow removing the saved image (products fall back to their category photo). */
  removable?: boolean;
  onBusyChange?: (busy: boolean) => void;
}

/**
 * Photo field. The resized file is placed in a real <input type="file" name="image">,
 * so the surrounding <form> submits it like any other field.
 */
export function ImagePicker({ current, fallback, removable, onBusyChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => { onBusyChange?.(busy); }, [busy, onBusyChange]);

  const accept = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const small = await resizeImage(file);
      const dt = new DataTransfer();
      dt.items.add(small);
      inputRef.current!.files = dt.files;
      setPreview(URL.createObjectURL(small));
      setRemoved(false);
    } catch (e) {
      if (inputRef.current) inputRef.current.value = "";
      setError(e instanceof Error ? e.message : "Image invalide.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    if (inputRef.current) inputRef.current.value = "";
    setPreview(null);
    setError(null);
  };

  const shown = preview ?? (removed ? null : current) ?? fallback ?? null;
  const isFallback = !preview && (removed || !current) && !!fallback;

  return (
    <div className="admin-field">
      <span>Photo</span>
      <div
        className={`image-picker${drag ? " is-drag" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); accept(e.dataTransfer.files[0]); }}
      >
        <div className="image-picker-preview">
          {shown ? <img src={shown} alt="" /> : <ImagePlus size={28} aria-hidden="true" />}
          {isFallback && <span className="photo-tag">Photo de la catégorie</span>}
          {busy && <span className="image-picker-busy">Préparation…</span>}
        </div>
        <div className="image-picker-actions">
          <label className="button button-muted image-picker-choose">
            <ImagePlus size={16} aria-hidden="true" /> {shown && !isFallback ? "Changer la photo" : "Choisir une photo"}
            <input
              ref={inputRef}
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
              className="sr-only"
              // Setting input.files from code does not fire change, so this only sees user picks.
              onChange={(e) => accept(e.target.files?.[0])}
            />
          </label>
          {preview && (
            <button type="button" className="admin-text-btn" onClick={reset}><RotateCcw size={14} /> Annuler</button>
          )}
          {removable && current && !preview && (
            <button type="button" className="admin-text-btn" onClick={() => setRemoved(!removed)} aria-pressed={removed}>
              {removed ? <><RotateCcw size={14} /> Garder la photo</> : <><Trash2 size={14} /> Retirer la photo</>}
            </button>
          )}
          <p className="admin-hint">Glissez une image ici ou choisissez-la. Elle est réduite automatiquement (1600 px).</p>
        </div>
      </div>
      {removed && <input type="hidden" name="removeImage" value="on" />}
      {error && <p className="admin-alert admin-alert--error" role="alert">{error}</p>}
    </div>
  );
}
