/**
 * Menu types, starting data and helpers.
 *
 * The live menu is edited in the admin portal (/admin) and stored by src/lib/store.ts.
 * seedCategories / seedMenu below are only the starting point used until the first save
 * (initial research, not a verified menu: prices and descriptions stay null until the
 * owner fills them in).
 *
 * Seed photos are generic stock illustrations (imageKind "generic"); photos uploaded in
 * the portal can be marked as the restaurant's own (imageKind "restaurant").
 */
export type ImageKind = "restaurant" | "generic";

export interface MenuItem {
  id: string;
  category: string;           // Category.id
  name: string;               // French name as on the menu
  nameEn?: string;            // optional English translation
  description: string | null;
  price: number | null;       // EUR; null = not confirmed
  vegetarian: boolean | null; // null = not confirmed
  spice: 1 | 2 | 3 | null;
  image: string | null;       // /images/... or an uploaded image URL
  imageKind: ImageKind | null; // never present generic as Le Derviche's own photo
  verified: boolean;          // true once saved from the admin portal
  featured: boolean;          // shown in "Nos plats signatures" on the home page
}

export interface Category {
  id: string;
  label: string;   // English
  labelFr: string;
  image: string;
  imageKind: ImageKind;
}

export interface MenuData {
  categories: Category[];
  items: MenuItem[];
}

const img = (file: string) => `/images/dishes/${file}.webp`;

export const seedCategories: Category[] = [
  { id: "starters", label: "Starters", labelFr: "Entrées", image: img("samosa"), imageKind: "generic" },
  { id: "chicken", label: "Chicken", labelFr: "Poulet", image: img("butter-chicken"), imageKind: "generic" },
  { id: "lamb", label: "Lamb", labelFr: "Agneau", image: img("lamb-curry"), imageKind: "generic" },
  { id: "seafood", label: "Seafood", labelFr: "Poissons et crevettes", image: img("prawn-curry"), imageKind: "generic" },
  { id: "vegetarian", label: "Vegetarian", labelFr: "Végétarien", image: img("paneer-tikka"), imageKind: "generic" },
  { id: "biryani-rice", label: "Biryani & Rice", labelFr: "Biryani et riz", image: img("biryani-pot"), imageKind: "generic" },
  { id: "naan-breads", label: "Naan & Breads", labelFr: "Naan et pains", image: img("garlic-naan"), imageKind: "generic" },
  { id: "desserts", label: "Desserts", labelFr: "Desserts", image: img("gajar-halwa"), imageKind: "generic" },
  { id: "burgers", label: "Burgers", labelFr: "Burgers", image: img("burger"), imageKind: "generic" },
  { id: "sandwiches", label: "Sandwiches", labelFr: "Sandwichs", image: img("sandwich"), imageKind: "generic" },
  { id: "tacos", label: "Tacos", labelFr: "Tacos", image: img("tacos"), imageKind: "generic" },
];

const base = { description: null, price: null, vegetarian: null, spice: null, image: null, imageKind: null, verified: false, featured: false } as const;
/** Generic illustration for a single dish. */
const photo = (file: string) => ({ image: img(file), imageKind: "generic" as const });

export const seedMenu: MenuItem[] = [
  { ...base, id: "starters-meat-samosas", category: "starters", name: "Samoussas à la viande", nameEn: "Meat samosas", ...photo("samosa") },
  { ...base, id: "starters-vegetable-fritters", category: "starters", name: "Beignets de légumes", nameEn: "Vegetable fritters", ...photo("fritters") },
  { ...base, id: "starters-shrimp-samosas", category: "starters", name: "Samoussas aux crevettes", nameEn: "Shrimp samosas" },
  { ...base, id: "starters-assorted-starters", category: "starters", name: "Assortiment d'entrées", nameEn: "Assorted starters", ...photo("mixed-grill") },
  { ...base, id: "chicken-butter-chicken", featured: true, category: "chicken", name: "Butter Chicken", nameEn: "Butter Chicken", ...photo("butter-chicken") },
  { ...base, id: "chicken-chicken-tikka-masala", featured: true, category: "chicken", name: "Chicken Tikka Masala", nameEn: "Chicken Tikka Masala", ...photo("chicken-tikka-masala") },
  { ...base, id: "chicken-poulet-madras", category: "chicken", name: "Poulet Madras", nameEn: "Madras Chicken", ...photo("red-curry") },
  { ...base, id: "chicken-poulet-tandoori", featured: true, category: "chicken", name: "Poulet Tandoori", nameEn: "Tandoori Chicken", ...photo("tandoori-chicken") },
  { ...base, id: "chicken-poulet-palak", category: "chicken", name: "Poulet Palak", nameEn: "Chicken with spinach" },
  { ...base, id: "chicken-poulet-curry", category: "chicken", name: "Poulet Curry", nameEn: "Chicken Curry", ...photo("chicken-curry") },
  { ...base, id: "chicken-poulet-derviche-korma", category: "chicken", name: "Poulet Derviche Korma", nameEn: "Derviche Chicken Korma", ...photo("korma") },
  { ...base, id: "chicken-poulet-jalfrezi", category: "chicken", name: "Poulet Jalfrezi", nameEn: "Chicken Jalfrezi" },
  { ...base, id: "lamb-agneau-madras", category: "lamb", name: "Agneau Madras", nameEn: "Lamb Madras" },
  { ...base, id: "lamb-agneau-tikka-masala", category: "lamb", name: "Agneau Tikka Masala", nameEn: "Lamb Tikka Masala" },
  { ...base, id: "lamb-agneau-punjab", category: "lamb", name: "Agneau Punjab", nameEn: "Lamb Punjab" },
  { ...base, id: "lamb-agneau-palak", category: "lamb", name: "Agneau Palak", nameEn: "Lamb with spinach" },
  { ...base, id: "lamb-agneau-vindaloo", category: "lamb", name: "Agneau Vindaloo", nameEn: "Lamb Vindaloo" },
  { ...base, id: "lamb-agneau-aubergine", category: "lamb", name: "Agneau Aubergine", nameEn: "Lamb with aubergine" },
  { ...base, id: "lamb-agneau-derviche-korma", category: "lamb", name: "Agneau Derviche Korma", nameEn: "Derviche Lamb Korma" },
  { ...base, id: "seafood-crevettes-derviche-korma", category: "seafood", name: "Crevettes Derviche Korma", nameEn: "Derviche Prawn Korma", ...photo("prawn-curry") },
  { ...base, id: "seafood-poisson-massala", category: "seafood", name: "Poisson Massala", nameEn: "Fish Masala", ...photo("fish-curry") },
  { ...base, id: "seafood-poisson-derviche-korma", category: "seafood", name: "Poisson Derviche Korma", nameEn: "Derviche Fish Korma" },
  { ...base, id: "seafood-crevettes-aubergines", category: "seafood", name: "Crevettes Aubergines", nameEn: "Prawns with aubergine" },
  { ...base, id: "vegetarian-sag-panir", category: "vegetarian", name: "Sag Panir", nameEn: "Spinach and paneer", ...photo("palak-paneer") },
  { ...base, id: "vegetarian-bartha", category: "vegetarian", name: "Bartha", nameEn: "Bharta" },
  { ...base, id: "vegetarian-dall-makhani", category: "vegetarian", name: "Dall Makhani", nameEn: "Dal Makhani", ...photo("dal") },
  { ...base, id: "vegetarian-vegetable-biryani", category: "vegetarian", name: "Vegetable Biryani", nameEn: "Vegetable Biryani", ...photo("vegetable-biryani") },
  { ...base, id: "vegetarian-vegetable-fritters", category: "vegetarian", name: "Beignets de légumes", nameEn: "Vegetable fritters", ...photo("fritters") },
  { ...base, id: "biryani-rice-chicken-biryani", featured: true, category: "biryani-rice", name: "Chicken Biryani", nameEn: "Chicken Biryani", ...photo("chicken-biryani") },
  { ...base, id: "biryani-rice-lamb-biryani", category: "biryani-rice", name: "Lamb Biryani", nameEn: "Lamb Biryani", ...photo("lamb-biryani") },
  { ...base, id: "biryani-rice-prawn-biryani", category: "biryani-rice", name: "Prawn Biryani", nameEn: "Prawn Biryani" },
  { ...base, id: "biryani-rice-vegetable-biryani", category: "biryani-rice", name: "Vegetable Biryani", nameEn: "Vegetable Biryani", ...photo("vegetable-biryani") },
  { ...base, id: "biryani-rice-biryani-derviche", category: "biryani-rice", name: "Biryani Derviche", nameEn: "Derviche Biryani", ...photo("biryani-pot") },
  { ...base, id: "biryani-rice-sada-chawal", category: "biryani-rice", name: "Sada Chawal", nameEn: "Plain rice", ...photo("plain-rice") },
  { ...base, id: "biryani-rice-safran-chawal", category: "biryani-rice", name: "Safran Chawal", nameEn: "Saffron rice" },
  { ...base, id: "biryani-rice-pois-pulao", category: "biryani-rice", name: "Pois Pulao", nameEn: "Pea pulao", ...photo("pea-pulao") },
  { ...base, id: "naan-breads-plain-naan", category: "naan-breads", name: "Plain Naan", nameEn: "Plain Naan", ...photo("naan-curries") },
  { ...base, id: "naan-breads-garlic-naan", category: "naan-breads", name: "Garlic Naan", nameEn: "Garlic Naan", ...photo("garlic-naan") },
  { ...base, id: "naan-breads-cheese-naan", category: "naan-breads", name: "Cheese Naan", nameEn: "Cheese Naan" },
  { ...base, id: "naan-breads-le-derviche-paratha", category: "naan-breads", name: "Le Derviche Paratha", nameEn: "Le Derviche Paratha" },
  { ...base, id: "desserts-gulab-jamun", category: "desserts", name: "Gulab Jamun", nameEn: "Gulab Jamun" },
  { ...base, id: "desserts-kulfi", category: "desserts", name: "Kulfi", nameEn: "Kulfi" },
  { ...base, id: "desserts-patisserie-indienne", category: "desserts", name: "Pâtisserie indienne", nameEn: "Indian pastry", ...photo("gajar-halwa") },
  { ...base, id: "desserts-gateau-du-chef", category: "desserts", name: "Gâteau du chef", nameEn: "Chef's cake" },
  { ...base, id: "burgers-naan-burgers", category: "burgers", name: "Naan burgers", nameEn: "Naan burgers" },
  { ...base, id: "burgers-cheeseburgers", category: "burgers", name: "Cheeseburgers", nameEn: "Cheeseburgers", ...photo("burger") },
  { ...base, id: "burgers-doubles-cheeseburgers", category: "burgers", name: "Doubles cheeseburgers", nameEn: "Double cheeseburgers" },
  { ...base, id: "sandwiches-sandwichs-naan", category: "sandwiches", name: "Sandwichs naan", nameEn: "Naan sandwiches" },
  { ...base, id: "sandwiches-sandwichs-steak", category: "sandwiches", name: "Sandwichs steak", nameEn: "Steak sandwiches", ...photo("sandwich") },
  { ...base, id: "sandwiches-cordon-bleu", category: "sandwiches", name: "Cordon Bleu", nameEn: "Cordon Bleu" },
  { ...base, id: "tacos-tacos", category: "tacos", name: "Tacos", nameEn: "Tacos", ...photo("tacos") },
];

export const categoryById = (categories: Category[], id: string) => categories.find((c) => c.id === id);

/** The dish photo, or its category's photo when the dish has none. */
export const imageFor = (item: MenuItem, categories: Category[]): { src: string; kind: ImageKind } => {
  if (item.image) return { src: item.image, kind: item.imageKind ?? "generic" };
  const cat = categoryById(categories, item.category);
  return cat ? { src: cat.image, kind: cat.imageKind } : { src: "/images/dishes/thali.webp", kind: "generic" };
};

export const formatPrice = (price: number | null) =>
  price === null ? "Prix à confirmer" : `${price.toFixed(2).replace(".", ",")} €`;

/** Lowercase and strip accents so "gateau" finds "Gâteau" and "samoussa" finds "Samoussas". */
export const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export const searchMenu = (data: MenuData, q: string, cat?: string) => {
  const s = normalize(q);
  return data.items.filter((m) => {
    if (cat && m.category !== cat) return false;
    if (!s) return true;
    const c = categoryById(data.categories, m.category);
    return normalize(`${m.name} ${m.nameEn ?? ""} ${m.description ?? ""} ${c?.labelFr ?? ""} ${c?.label ?? ""}`).includes(s);
  });
};
