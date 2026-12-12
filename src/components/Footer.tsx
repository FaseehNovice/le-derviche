import Link from "next/link";
import { Bike, Facebook, Mail, MapPin, Phone } from "lucide-react";
import { hoursLabel, nav, restaurant } from "@/data/restaurant";

export function Footer() {
  const { address } = restaurant;
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="footer-brand">Le Derviche</Link>
            <p className="body-muted" style={{ maxWidth: "21rem", marginTop: "1.25rem" }}>Une cuisine indienne et pakistanaise authentique, servie avec tradition et passion à Bischwiller.</p>
          </div>
          <div>
            <p className="eyebrow">Explorer</p>
            <nav aria-label="Pied de page" className="footer-links">
              {nav.map((i) => <Link key={i.href} href={i.href}>{i.labelFr}</Link>)}
            </nav>
          </div>
          <div>
            <p className="eyebrow">Coordonnées</p>
            <div className="footer-links">
              <a href={restaurant.links.directions} target="_blank" rel="noreferrer" className="icon-link"><MapPin size={16} /><span>{address.street}<br />{address.postalCode} {address.city}</span></a>
              <a href={restaurant.phones.primary.href} className="icon-link"><Phone size={16} />{restaurant.phones.primary.display}</a>
              <a href={`mailto:${restaurant.email}`} className="icon-link"><Mail size={16} /><span className="break-all">{restaurant.email}</span></a>
              <a href={restaurant.links.delivery} target="_blank" rel="noreferrer" className="icon-link"><Bike size={16} />Livraison Uber Eats</a>
            </div>
          </div>
          <div>
            <p className="eyebrow">Horaires</p>
            <p className="body-muted" style={{ marginTop: "1.25rem", fontSize: ".86rem" }}>{hoursLabel}</p>
            <a className="button button-muted" href={restaurant.links.reservations} target="_blank" rel="noreferrer" style={{ marginTop: "1.25rem" }}>Réserver</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Le Derviche · Photos d’illustration</span>
          <a href={restaurant.links.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={18} /></a>
        </div>
      </div>
    </footer>
  );
}
