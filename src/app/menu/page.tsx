import type { Metadata } from "next";
import { MenuExplorer } from "@/components/menu/MenuExplorer";

export const metadata: Metadata = {
  title: "La carte",
  description: "La carte du Derviche : entrées, poulet, agneau, poissons, plats végétariens, biryanis, naans et desserts.",
};

export default function MenuPage() {
  return (
    <div className="page-top">
      <header className="container page-header page-header--compact">
        <p className="eyebrow">Carte du restaurant</p>
        <h1 className="h1" style={{ margin: "1rem 0" }}>La carte Le Derviche</h1>
        <p className="body-muted" style={{ maxWidth: "40rem" }}>
          Explorez nos spécialités indiennes et pakistanaises, ouvrez un plat pour le découvrir et composez votre sélection avant de commander.
          Les prix et descriptions sont affichés uniquement lorsqu’ils sont confirmés.
        </p>
      </header>
      <MenuExplorer />
    </div>
  );
}
