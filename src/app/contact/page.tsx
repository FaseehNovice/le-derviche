import type { Metadata } from "next";
import { Bike, Facebook, Mail, MapPin, Phone } from "lucide-react";
import { hoursLabel, restaurant } from "@/data/restaurant";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const { address, phones } = restaurant;
  return (
    <div className="page-top">
      <header className="container page-header page-header--compact">
        <p className="eyebrow">Nous trouver</p>
        <h1 className="h1" style={{ margin: "1rem 0" }}>Contactez Le Derviche.</h1>
      </header>
      <section className="container" style={{ paddingBottom: "var(--space-section)" }}>
        <div className="contact-grid">
          <div className="contact-panel">
            <p className="eyebrow">Coordonnées</p>
            <div className="contact-links">
              <a href={restaurant.links.directions} target="_blank" rel="noreferrer" className="icon-link"><MapPin /><span>{address.street}<br />{address.postalCode} {address.city}, {address.country}</span></a>
              <a href={phones.primary.href} className="icon-link"><Phone />{phones.primary.display}</a>
              <a href={phones.secondary.href} className="icon-link"><Phone />{phones.secondary.display}</a>
              <a href={`mailto:${restaurant.email}`} className="icon-link"><Mail /><span className="break-all">{restaurant.email}</span></a>
              <a href={restaurant.links.facebook} target="_blank" rel="noreferrer" className="icon-link"><Facebook />Facebook</a>
              <a href={restaurant.links.delivery} target="_blank" rel="noreferrer" className="icon-link"><Bike />Livraison via Uber Eats</a>
            </div>
          </div>
          <div className="contact-panel contact-panel--alt">
            <p className="eyebrow">Horaires</p>
            <p className="body-muted" style={{ marginTop: "1.5rem" }}>{hoursLabel}</p>
            <a className="button" href={restaurant.links.reservations} target="_blank" rel="noreferrer" style={{ marginTop: "2rem" }}>Voir les réservations</a>
          </div>
        </div>
      </section>
      <section className="container" style={{ paddingBottom: "var(--space-section)" }}>
        <iframe className="map-embed" title="Carte Le Derviche" src="https://www.google.com/maps?q=Le+Derviche,+3+Rue+de+la+Couronne,+67240+Bischwiller,+France&output=embed" width="100%" height="420" loading="lazy" />
      </section>
    </div>
  );
}
