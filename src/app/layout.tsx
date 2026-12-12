import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Loader } from "@/components/Loader";
import { restaurant, siteUrl } from "@/data/restaurant";

const description = "Cuisine indienne et pakistanaise authentique à Bischwiller : currys, biryanis, naans et spécialités tandoori.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Le Derviche | Restaurant indien & pakistanais à Bischwiller", template: "%s | Le Derviche" },
  description,
  openGraph: {
    title: "Le Derviche",
    description: "Un voyage inoubliable au cœur des saveurs de l’Inde et du Pakistan.",
    images: ["/images/hero/hero-food.webp"],
    locale: "fr_FR",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: restaurant.name,
  url: siteUrl,
  servesCuisine: ["Indian", "Pakistani"],
  address: {
    "@type": "PostalAddress",
    streetAddress: restaurant.address.street,
    postalCode: restaurant.address.postalCode,
    addressLocality: restaurant.address.city,
    addressCountry: restaurant.address.countryCode,
  },
  telephone: restaurant.phones.primary.e164,
  email: restaurant.email,
  hasMenu: `${siteUrl}/menu`,
  acceptsReservations: restaurant.links.reservations,
  sameAs: [restaurant.links.facebook],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <a href="#main" className="skip-link">Aller au contenu</a>
        <Loader />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
