import type { Metadata } from "next";
import { adminConfigured } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Connexion" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="admin-login">
      <div className="card admin-login-card">
        <p className="brand-name" style={{ textAlign: "center" }}>Le Derviche</p>
        <p className="eyebrow" style={{ justifyContent: "center", width: "100%", marginTop: ".75rem" }}>Administration</p>
        {adminConfigured() ? (
          <LoginForm next={next ?? ""} />
        ) : (
          <p className="admin-alert admin-alert--error">
            Le portail n’est pas encore activé : définissez la variable d’environnement <code>ADMIN_PASSWORD</code> (dans <code>.env.local</code> en local, ou dans les réglages du projet Vercel).
          </p>
        )}
        <a href="/" className="admin-link-muted">← Retour au site</a>
      </div>
    </main>
  );
}
