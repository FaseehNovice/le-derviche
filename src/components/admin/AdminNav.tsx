"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions";

const links = [
  { href: "/admin", label: "Plats" },
  { href: "/admin/categories", label: "Catégories" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <header className="admin-bar">
      <div className="container admin-bar-inner">
        <Link href="/admin" className="brand">
          <span className="brand-name">Le Derviche</span>
          <span className="brand-place">Administration</span>
        </Link>
        <nav aria-label="Administration" className="admin-tabs">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={`nav-link${pathname === l.href ? " active" : ""}`} aria-current={pathname === l.href ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="admin-bar-actions">
          <a href="/menu" target="_blank" rel="noreferrer" className="admin-icon-btn" title="Voir la carte en ligne"><ExternalLink size={18} /><span className="admin-hide-sm">Voir le site</span></a>
          <form action={logout}>
            <button type="submit" className="admin-icon-btn" title="Se déconnecter"><LogOut size={18} /><span className="admin-hide-sm">Déconnexion</span></button>
          </form>
        </div>
      </div>
    </header>
  );
}
