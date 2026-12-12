import type { Metadata } from "next";
import Image from "next/image";
import { hoursLabel, restaurant } from "@/data/restaurant";

export const metadata: Metadata = { title: "Réserver" };

export default function ReservationsPage() {
  return (
    <div className="page-top">
      <section className="container split" style={{ paddingBottom: "var(--space-section)" }}>
        <div>
          <p className="eyebrow">Réservation</p>
          <h1 className="h1" style={{ margin: "1.25rem 0" }}>Votre table vous attend.</h1>
          <p className="body-muted" style={{ maxWidth: "34rem" }}>Effectuez votre demande de réservation via le système en ligne du restaurant. Aucun paiement ou confirmation n’est réalisé sur ce site.</p>
          <div className="button-row" style={{ marginTop: "2rem" }}>
            <a className="button" href={restaurant.links.reservations} target="_blank" rel="noreferrer">Ouvrir la réservation</a>
            <a className="button button-muted" href={restaurant.phones.secondary.href}>Appeler</a>
          </div>
          <div style={{ marginTop: "2.5rem", borderTop: "1px solid var(--border-gold)", paddingTop: "1.5rem" }}>
            <p className="eyebrow">Horaires</p>
            <p className="body-muted" style={{ marginTop: ".8rem" }}>{hoursLabel}</p>
          </div>
        </div>
        <div className="ornament image-wrap arch-media">
          <Image src="/images/dishes/thali.webp" alt="Thali de spécialités indiennes (photo d’illustration)" fill sizes="(max-width:900px) 100vw, 50vw" style={{ objectFit: "cover" }} />
        </div>
      </section>
    </div>
  );
}
