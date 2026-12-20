import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Galerie" };

// Stock illustrations only, until the owner supplies photos of the restaurant and its dishes.
const photos = [
  { src: "/images/dishes/butter-chicken.webp", caption: "Butter chicken" },
  { src: "/images/dishes/thali.webp", caption: "Thali de spécialités" },
  { src: "/images/dishes/samosa.webp", caption: "Samoussas" },
  { src: "/images/dishes/biryani-pot.webp", caption: "Biryani" },
  { src: "/images/dishes/grill-skewers.webp", caption: "Grillades au feu" },
  { src: "/images/ingredients/spices.webp", caption: "Épices" },
];

export default function GalleryPage() {
  return (
    <div className="page-top">
      <header className="container page-header page-header--compact">
        <p className="eyebrow">Galerie</p>
        <h1 className="h1" style={{ margin: "1rem 0" }}>Une invitation aux sens.</h1>
        <p className="body-muted" style={{ maxWidth: "38rem" }}>Un aperçu des saveurs de la cuisine indienne et pakistanaise. Ces images sont des photos d’illustration ; les photos du restaurant arrivent bientôt.</p>
      </header>
      <section className="container" style={{ paddingBottom: "var(--space-section)" }}>
        <div className="gallery-grid">
          {photos.map((photo) => (
            <figure key={photo.src} className="image-wrap">
              <Image src={photo.src} alt={`${photo.caption} (photo d’illustration)`} fill sizes="(max-width:640px) 100vw, (max-width:900px) 50vw, 60vw" style={{ objectFit: "cover" }} />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
