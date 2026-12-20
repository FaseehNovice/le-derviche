# Le Derviche

Website for Le Derviche, an Indian and Pakistani restaurant in Bischwiller (France).
Next.js 15 (App Router), React 19, TypeScript, framer-motion, lucide-react. Plain CSS (no Tailwind).

## Commands
    npm install
    npm run dev         # http://localhost:3000
    npm run build       # production build (also type-checks)
    npm run start
    npm run typecheck

Set `NEXT_PUBLIC_SITE_URL` (for example `https://www.lederviche.fr`) at build time.
Until it is set, metadata, sitemap, robots and JSON-LD use the placeholder `https://le-derviche.example`.

## Structure
- `src/app/*`: pages (home, about, menu, gallery, reservations, contact), sitemap, robots
- `src/components/menu/*`: interactive menu (search, categories, dish dialog, "Ma sélection")
- `src/app/admin/*`, `src/components/admin/*`: admin portal (dishes and categories)
- `src/lib/store.ts`: where the menu is stored; `src/lib/auth.ts` + `src/middleware.ts`: admin login
- `src/data/restaurant.ts`: restaurant facts; `src/data/menu.ts`: menu types, helpers and the starting menu
- `src/lib/motion.ts`: animation settings; `src/lib/useModal.ts`: accessible dialog behaviour
- `src/app/globals.css`: design tokens and component styles
- `docs/ASSET_SOURCES.md`: where every image comes from

## Admin portal (/admin)
Add, edit and delete dishes (photo, names, price, description, vegetarian, signature dish)
and categories (photo, names, order). Changes appear on the site within seconds.

Setup on Vercel (once):
1. Storage → Create → Blob, and connect it to the project. This sets `BLOB_STORE_ID` (or `BLOB_READ_WRITE_TOKEN` on older stores).
2. Settings → Environment Variables: add `ADMIN_PASSWORD` (Production). Changing it logs everyone out.
3. Redeploy.

Locally, put `ADMIN_PASSWORD` in `.env.local` and run `npm run dev`: changes are saved to `.data/` and
`public/uploads/` on your computer (ignored by git), not to the live site.
Until the first save, the menu is the starting data in src/data/menu.ts.

## Rules
- Colours only via the CSS variables in globals.css. Only variables in use are kept. They keep their
  historical names (`--gold`, `burgundy`) but carry the owner's violet SAK Nexora palette.
- Motion only via src/lib/motion.ts (framer-motion). CSS transitions use the `--dur-*` and `--ease-*` tokens.
- Layout lives in globals.css classes (`.split`, `.grid-3`, `.page-top`…), which carry the mobile breakpoints.
  Use inline styles only for one-off spacing.
- Facts via src/data, menu via the admin portal; unconfirmed values stay null. The UI shows
  "Prix à confirmer" / "Horaires à confirmer" until they are filled in.
- Every stock photo is marked "Photo d'illustration". Never present a generic photo as the restaurant's own.
- Reservations link to https://lederviche.eatbu.com/?lang=en; no fake booking form.
  "Ma sélection" on the menu is a local reminder list only: it sends no order.
- Fonts are self-hosted woff2 files in public/fonts, loaded with @font-face in globals.css.
