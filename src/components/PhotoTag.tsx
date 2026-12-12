/** Small label shown on stock photos so they are never mistaken for Le Derviche's own. */
export function PhotoTag({ kind = "generic" }: { kind?: "generic" | "restaurant" | null }) {
  if (kind === "restaurant") return null;
  return <span className="photo-tag">Photo d’illustration</span>;
}
