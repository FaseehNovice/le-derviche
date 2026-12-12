/** Restaurant facts. Hours and the third phone number are unconfirmed. */
export type Hours = { day: string; open: string | null; close: string | null }[];

/**
 * Public site URL. The real domain is not known yet: set NEXT_PUBLIC_SITE_URL
 * at build time. Metadata, sitemap, robots and JSON-LD all read this value.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://le-derviche.example").replace(/\/$/, "");

export const restaurant = {
  name: "Le Derviche",
  category: "Indian and Pakistani restaurant",
  address: {
    street: "3 Rue de la Couronne",
    postalCode: "67240",
    city: "Bischwiller",
    country: "France",
    countryCode: "FR",
  },
  phones: {
    primary: { display: "+33 9 53 22 77 74", href: "tel:+33953227774", e164: "+33953227774" },
    secondary: { display: "+33 6 98 08 70 16", href: "tel:+33698087016", e164: "+33698087016" },
    // Appeared in a promotional post only. Confirm with the owner before publishing.
    unverified: { display: "03 88 63 12 12", href: "tel:+33388631212", publish: false },
  },
  email: "tayabcheema22@gmail.com",
  links: {
    facebook: "https://www.facebook.com/LeDerviche/",
    reservations: "https://lederviche.eatbu.com/?lang=en",
    delivery: "https://www.ubereats.com/fr/store/le-derviche/dGRxCC4tRbm8hQ1_H7b7ug",
    directions:
      "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent("Le Derviche, 3 Rue de la Couronne, 67240 Bischwiller, France"),
  },
  services: ["Dine-in", "Takeaway", "Home delivery", "Online reservations", "Vegetarian dishes"],
} as const;

/**
 * Sources conflict, so hours stay null until the owner supplies them.
 * While confirmed === false the UI shows "Horaires à confirmer auprès du restaurant."
 */
export const openingHours = {
  confirmed: false,
  note: "Hours pending owner confirmation.",
  schedule: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(
    (day) => ({ day, open: null, close: null }),
  ) as Hours,
};

export const hoursLabel = openingHours.confirmed ? "Horaires confirmés" : "Horaires à confirmer auprès du restaurant.";

export const nav = [
  { href: "/", label: "Home", labelFr: "Accueil" },
  { href: "/about", label: "Our Story", labelFr: "Notre histoire" },
  { href: "/menu", label: "Menu", labelFr: "La carte" },
  { href: "/gallery", label: "Gallery", labelFr: "Galerie" },
  { href: "/reservations", label: "Reservations", labelFr: "Réserver" },
  { href: "/contact", label: "Contact", labelFr: "Contact" },
] as const;
