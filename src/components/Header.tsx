"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { nav, restaurant } from "@/data/restaurant";
import { useModal } from "@/lib/useModal";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelRef = useModal<HTMLDivElement>(open, () => setOpen(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <>
      <header className={`site-header${scrolled || open ? " is-stuck" : ""}`}>
        <div className="container site-header-inner">
          <Link href="/" aria-label="Le Derviche - Accueil" className="brand">
            <span className="brand-name">Le Derviche</span>
            <span className="brand-place">Bischwiller</span>
          </Link>
          <nav aria-label="Navigation principale" className="desktop-nav">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className={`nav-link${pathname === item.href ? " active" : ""}`} aria-current={pathname === item.href ? "page" : undefined}>
                {item.labelFr}
              </Link>
            ))}
          </nav>
          <a className="button reserve-nav" href={restaurant.links.reservations} target="_blank" rel="noreferrer">Réserver une table</a>
          <button type="button" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)} className="menu-button">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {open && (
        <div id="mobile-nav" ref={panelRef} role="dialog" aria-modal="true" aria-label="Menu de navigation" className="mobile-nav">
          <nav>
            {nav.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`mobile-nav-link${pathname === item.href ? " active" : ""}`} aria-current={pathname === item.href ? "page" : undefined}>
                {item.labelFr}
              </Link>
            ))}
            <a className="button" href={restaurant.links.reservations} target="_blank" rel="noreferrer" style={{ marginTop: "1.5rem", width: "100%" }}>Réserver une table</a>
            <button type="button" className="sr-only" onClick={() => setOpen(false)}>Fermer le menu</button>
          </nav>
        </div>
      )}
    </>
  );
}
