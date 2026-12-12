# Image sources and licences

One row per file in `public/images`. Never label a generic photo as Le Derviche's own:
every image below is a **generic stock illustration**. The site marks each one with
"Photo d'illustration" (badge, caption or alt text), and `imageKind: "generic"` in `src/data/menu.ts`.

**There are currently no photos of the real restaurant or its dishes.** Replace these with
the owner's photos as soon as they are available. When you add one, record it here as `restaurant`
and set `imageKind: "restaurant"` on the dish.

All files come from the Unsplash CDN (`https://images.unsplash.com/photo-<id>`) under the
[Unsplash Licence](https://unsplash.com/license): free commercial use, no attribution required
(credit appreciated). Photographer names were not available at download time: look them up from
the photo id before launch if you want to credit them. Files were resized to 1200 px wide WebP (quality 72).

Checked 2026-12-11: the three files previously listed as eat-list.fr restaurant photos
(`interior-01`, the old `tandoori-chicken` now `grill-skewers`, `samosa`) are identical to their Unsplash originals, so they are generic.

## In use

| Local file | Unsplash photo id | Shows | Used for |
|---|---|---|---|
| hero/hero-food.webp | 1585937421612-70a008356fbe | Curries in copper pots | Home hero, Open Graph |
| dishes/butter-chicken.webp | 1603894584373-5ac82b2ae398 | Butter chicken | Butter Chicken, Poulet category, signature card, gallery |
| dishes/chicken-tikka-masala.webp | 1565557623262-b51c2513a641 | Curry with naan | Chicken Tikka Masala, home story |
| dishes/chicken-biryani.webp | 1588166524941-3bf61a9c41db | Chicken curry on rice | Chicken Biryani, signature card |
| dishes/lamb-biryani.webp | 1589302168068-964664d93dc0 | Biryani | Lamb Biryani |
| dishes/samosa.webp | 1601050690597-df0568f70950 | Samosas | Entrées category, Samoussas à la viande, gallery |
| dishes/garlic-naan.webp | 1617692855027-33b14f061079 | Naan with tandoori | Naan category, Garlic Naan |
| dishes/grill-skewers.webp | 1599487488170-d11ec9c172f0 | Skewers on a charcoal grill | About ("Cuisson au feu"), gallery |
| dishes/tandoori-chicken.webp | 1626074353765-517a681e40be | Tandoori chicken legs | Poulet Tandoori, signature card |
| dishes/vegetable-biryani.webp | 1642821373181-696a54913e93 | Vegetable biryani in a clay pot | Vegetable Biryani |
| dishes/biryani-pot.webp | 1633945274405-b6c8069047b0 | Biryani platter | Biryani category, Biryani Derviche, gallery |
| dishes/plain-rice.webp | 1516684732162-798a0062be99 | Cumin rice | Sada Chawal |
| dishes/pea-pulao.webp | 1596560548464-f010549b84d7 | Pulao | Pois Pulao |
| dishes/chicken-curry.webp | 1631452180519-c014fe946bc7 | Chicken curry with naan | Poulet Curry |
| dishes/red-curry.webp | 1455619452474-d2be8b1e70cd | Red curry with chillies | Poulet Madras |
| dishes/korma.webp | 1606471191009-63994c53433b | Creamy curry | Poulet Derviche Korma |
| dishes/lamb-curry.webp | 1593560704563-f176a2eb61db | Dark curry with rice | Agneau category |
| dishes/prawn-curry.webp | 1559847844-5315695dadae | Prawn curry | Seafood category, Crevettes Derviche Korma |
| dishes/fish-curry.webp | 1574484284002-952d92456975 | Fish in curry sauce | Poisson Massala |
| dishes/paneer-tikka.webp | 1567188040759-fb8a883dc6d8 | Paneer tikka | Végétarien category |
| dishes/palak-paneer.webp | 1589647363585-f4a7d3877b10 | Palak paneer | Sag Panir |
| dishes/dal.webp | 1626500155537-93690c24099e | Yellow dal | Dall Makhani |
| dishes/fritters.webp | 1627662168223-7df99068099a | Fried fritters | Beignets de légumes |
| dishes/mixed-grill.webp | 1628294895950-9805252327bc | Grilled skewers | Assortiment d'entrées |
| dishes/naan-curries.webp | 1567337710282-00832b415979 | Naan with curries | Plain Naan, About page |
| dishes/thali.webp | 1589778655375-3e622a9fc91c | Thali platter | Home "La maison", Reservations, gallery |
| dishes/gajar-halwa.webp | 1517244683847-7456b63c5969 | Carrot halwa | Desserts category, Pâtisserie indienne |
| dishes/burger.webp | 1568901346375-23c9450c58cd | Cheeseburger | Burgers category, Cheeseburgers |
| dishes/sandwich.webp | 1528735602780-2552fd46c7af | Toasted sandwich | Sandwichs category, Sandwichs steak |
| dishes/tacos.webp | 1565299585323-38d6b0865b47 | Tacos | Tacos |
| ingredients/spices.webp | (not recorded) | Whole and ground spices | About, gallery |
| ingredients/rice.webp | (not recorded) | Bowl of rice | About |

## Removed (2026-12-11)

Deleted because they were stock photos presented as the restaurant, or showed the wrong dish:
the old 2000 px hero, hero-restaurant, restaurant/interior-01, interior-02, atmosphere-01,
dishes/seafood (prawn spaghetti) and the old vegetable-biryani (a curry).

Promotional graphics from findglocal are brand references, not dish photography.
