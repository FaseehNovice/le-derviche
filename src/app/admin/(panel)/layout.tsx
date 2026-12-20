import { AdminNav } from "@/components/admin/AdminNav";
import { storageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const mode = storageMode();
  return (
    <>
      <AdminNav />
      <main className="container admin-main">
        {mode === "none" && (
          <p className="admin-alert admin-alert--error" role="alert">
            Le stockage n’est pas configuré : les modifications ne peuvent pas être enregistrées. Connectez un Blob store au projet Vercel
            (Storage → Create → Blob), puis redéployez.
          </p>
        )}
        {mode === "local" && (
          <p className="admin-alert">Mode local : les modifications sont enregistrées sur cet ordinateur (<code>.data/</code> et <code>public/uploads/</code>), pas sur le site en ligne.</p>
        )}
        {children}
      </main>
    </>
  );
}
