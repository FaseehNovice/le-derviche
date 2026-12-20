"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

const RELOAD_KEY = "ld:auto-reloaded";

/** True when the error comes from a page loaded before the latest deployment. */
const isStaleVersion = (error: Error) =>
  /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Server Action .* was not found|failed to find server action/i.test(`${error.name} ${error.message}`);

/**
 * Shown instead of Next.js' bare "Application error" screen.
 * After a new deployment, an open page can no longer load its code: reload it once automatically.
 */
export function ErrorScreen({ error, reset, fullPage }: { error: Error & { digest?: string }; reset: () => void; fullPage?: boolean }) {
  useEffect(() => {
    console.error(error);
    if (isStaleVersion(error) && !sessionStorage.getItem(RELOAD_KEY)) {
      sessionStorage.setItem(RELOAD_KEY, "1");
      window.location.reload();
    }
  }, [error]);

  return (
    <div className={fullPage ? "error-screen error-screen--full" : "error-screen"}>
      <p className="eyebrow">Oups</p>
      <h1 className="h2">Un problème est survenu.</h1>
      <p className="body-muted">Le site a peut-être été mis à jour pendant votre visite. Rechargez la page pour continuer.</p>
      <div className="button-row" style={{ justifyContent: "center" }}>
        <button type="button" className="button" onClick={() => { sessionStorage.removeItem(RELOAD_KEY); window.location.reload(); }}>
          <RotateCcw size={16} aria-hidden="true" /> Recharger la page
        </button>
        <button type="button" className="button button-muted" onClick={reset}>Réessayer</button>
      </div>
      {error.digest && <p className="body-muted error-screen-code">Code : {error.digest}</p>}
    </div>
  );
}
