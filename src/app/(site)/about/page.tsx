import type { Metadata } from "next";
import Image from "next/image";
import { PhotoTag } from "@/components/PhotoTag";

export const metadata: Metadata = { title: "Notre histoire" };

const ingredients = [
  { title: "Épices aromatiques", src: "/images/ingredients/spices.webp", alt: "Épices entières et moulues (photo d’illustration)" },
  { title: "Cuisson au feu", src: "/images/dishes/grill-skewers.webp", alt: "Brochettes grillées sur la braise (photo d’illustration)" },
  { title: "Recettes traditionnelles", src: "/images/ingredients/rice.webp", alt: "Bol de riz basmati (photo d’illustration)" },
];

export default function AboutPage() {
  return (
    <div className="page-top">
      <header className="container page-header">
        <p className="eyebrow">Notre histoire</p>
        <h1 className="h1" style={{ maxWidth: "14ch", margin: "1.25rem 0" }}>Tradition servie avec passion.</h1>
      </header>
      <section className="container split" style={{ paddingBottom: "var(--space-section)" }}>
        <div className="ornament image-wrap arch-media">
          <Image src="/images/dishes/naan-curries.webp" alt="Naans et currys (photo d’illustration)" fill sizes="(max-width:900px) 100vw, 50vw" style={{ objectFit: "cover" }} />
        </div>
        <div>
          <p className="eyebrow">Une cuisine de tradition</p>
          <h2 className="h2" style={{ margin: "1.25rem 0" }}>Les saveurs indiennes et pakistanaises à Bischwiller.</h2>
          <p className="body-muted">Le Derviche propose une cuisine chaleureuse qui réunit currys traditionnels, biryanis, pains naan et spécialités tandoori dans une ambiance élégante et accueillante.</p>
          <p className="body-muted" style={{ marginTop: "1.25rem" }}>Nous privilégions une présentation claire, une expérience conviviale et des plats généreux pour les repas sur place, à emporter ou livrés.</p>
        </div>
      </section>
      <section className="section" style={{ background: "var(--burgundy-deep)" }}>
        <div className="container">
          <p className="eyebrow">Les ingrédients</p>
          <div className="grid-3" style={{ marginTop: "2rem" }}>
            {ingredients.map((item) => (
              <article className="card" key={item.title} style={{ overflow: "hidden" }}>
                <div className="image-wrap" style={{ height: "18rem" }}>
                  <Image src={item.src} alt={item.alt} fill sizes="(max-width:900px) 100vw, 33vw" style={{ objectFit: "cover" }} />
                  <PhotoTag />
                </div>
                <h3 style={{ padding: "1.25rem", margin: 0 }}>{item.title}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
