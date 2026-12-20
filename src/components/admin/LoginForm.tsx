"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { login } from "@/app/admin/actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, null);
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="admin-form" style={{ marginTop: "1.5rem" }}>
      <input type="hidden" name="next" value={next} />
      <label className="admin-field">
        <span>Mot de passe</span>
        <span className="admin-password">
          <input className="filter-input" name="password" type={show ? "text" : "password"} autoComplete="current-password" required autoFocus />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
      </label>
      {state && !state.ok && <p className="admin-alert admin-alert--error" role="alert">{state.message}</p>}
      <button className="button" type="submit" disabled={pending} style={{ width: "100%" }}>
        <LogIn size={16} aria-hidden="true" /> {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
