import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { restaurant } from "@/data/restaurant";
import { categoryById, imageFor } from "@/data/menu";
import { getMenuData } from "@/lib/store";
import { PhotoTag } from "@/components/PhotoTag";

// Rebuilt when the menu is edited in /admin; this is only a safety net.
export const revalidate = 3600;

export default async function HomePage() {
  const data = await getMenuData();
  const signature = data.items.filter((m) => m.featured).slice(0, 8).map((item) => ({
    ...item,
    subtitle: categoryById(data.categories, item.category)?.labelFr ?? "",
    photo: imageFor(item, data.categories),
  }));
  return (
    <>
      <section className="home-hero">
        <Image src="/images/hero/hero-food.webp" alt="Currys indiens servis en cocotte (photo d’illustration)" fill priority sizes="100vw" style={{ objectFit: "cover", transform: "scale(1.02)" }} />
        <div className="hero-overlay" />
        <div className="container home-hero-copy">
          <p className="eyebrow">Restaurant indien & pakistanais · Bischwiller</p>
          <h1 className="display" style={{ maxWidth: "13ch", margin: "1.5rem 0" }}>LE DERVICHE</h1>
          <p className="gold-gradient-text hero-tagline">Un voyage inoubliable au cœur des saveurs de l’Inde.</p>
          <p className="body-muted" style={{ maxWidth: "34rem", margin: "1.5rem 0 2.25rem" }}>Découvrez une cuisine indienne et pakistanaise authentique, où tradition, épices aromatiques et passion se retrouvent.</p>
          <div className="button-row">
            <Link className="button" href="/menu">Explorer la carte</Link>
            <a className="button button-muted" href={restaurant.links.reservations} target="_blank" rel="noreferrer">Réserver une table</a>
          </div>
        </div>
        <a href="#story" aria-label="Découvrir la suite" className="hero-scroll"><ArrowDown size={22} /></a>
      </section>

      <section id="story" className="section">
        <div className="container split split--story">
          <div className="ornament image-wrap arch-media arch-media--tall">
            <Image src="/images/dishes/chicken-tikka-masala.webp" alt="Curry et naan (photo d’illustration)" fill sizes="(max-width:900px) 100vw, 45vw" style={{ objectFit: "cover" }} />
          </div>
          <div>
            <p className="eyebrow">Notre identité</p>
            <h2 className="h2" style={{ margin: "1.25rem 0" }}>Plus qu’un repas.<br /><span style={{ color: "var(--gold-light)" }}>Un voyage de saveurs.</span></h2>
            <div className="gold-line" style={{ margin: "2rem 0" }} />
            <p className="body-muted" style={{ maxWidth: "35rem" }}>Le Derviche célèbre les influences culinaires indiennes et pakistanaises à travers des spécialités généreuses, des épices aromatiques et des recettes traditionnelles.</p>
            <Link className="button button-muted" href="/about" style={{ marginTop: "2rem" }}>Découvrir notre histoire <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--burgundy-deep)" }}>
        <div className="container">
          <div className="section-head">
            <div><p className="eyebrow">Sélections emblématiques</p><h2 className="h2" style={{ marginTop: "1rem" }}>Nos plats signatures</h2></div>
            <Link className="button button-muted" href="/menu">Voir la carte <ArrowRight size={16} /></Link>
          </div>
          {signature.length > 0 && <div className="signature-grid">
            {signature.map((dish) => (
              <Link className="signature-link" key={dish.id} href={`/menu#${dish.id}`}>
                <article className="card signature-card">
                  <div className="image-wrap signature-card-image">
                    <Image src={dish.photo.src} alt={dish.photo.kind === "restaurant" ? dish.name : `${dish.name} (photo d’illustration)`} fill sizes="(max-width:900px) 50vw, 25vw" style={{ objectFit: "cover" }} />
                    <PhotoTag kind={dish.photo.kind} />
                  </div>
                  <div className="signature-card-copy"><p className="eyebrow">{dish.subtitle}</p><h3 className="h3">{dish.name}</h3></div>
                </article>
              </Link>
            ))}
          </div>}
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div>
            <p className="eyebrow">La maison</p>
            <h2 className="h2" style={{ margin: "1.25rem 0" }}>Tradition servie avec passion.</h2>
            <p className="body-muted">Une table chaleureuse à Bischwiller où les saveurs indiennes et pakistanaises rencontrent l’art de recevoir. Sur place, à emporter ou en livraison.</p>
            <div className="button-row" style={{ marginTop: "2rem" }}>
              <Link className="button" href="/gallery">Voir les images</Link>
              <a className="button button-muted" href={restaurant.links.delivery} target="_blank" rel="noreferrer">Commander en livraison</a>
            </div>
          </div>
          <div className="image-wrap ornament arch-media">
            <Image src="/images/dishes/thali.webp" alt="Thali de spécialités indiennes (photo d’illustration)" fill sizes="(max-width:900px) 100vw, 50vw" style={{ objectFit: "cover" }} />
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--burgundy)", textAlign: "center" }}>
        <div className="container">
          <p className="eyebrow">Bienvenue à votre table</p>
          <h2 className="h2" style={{ maxWidth: "16ch", margin: "1.25rem auto" }}>Réservez votre moment au Derviche.</h2>
          <div className="button-row" style={{ justifyContent: "center" }}>
            <a className="button" href={restaurant.links.reservations} target="_blank" rel="noreferrer">Réserver en ligne</a>
            <a className="button button-muted" href={restaurant.phones.secondary.href}>Appeler le restaurant</a>
          </div>
        </div>
      </section>
    </>
  );
}
