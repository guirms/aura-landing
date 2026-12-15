# aura-landing

Scroll-driven landing for **Aura Collection** (four body splashes, a body oil and a body cream), in the mould of
`../jewel-sciences`. Planning notes, storyboard and prompts: `../../scopes/aura-scroll-landing/scope.md`.

**Status (14/12/2026):** shop logic and three layout prototypes. There is no `index.html` and no film yet, so
`npm run build` does not work until the layout is chosen.

- `npm run dev`, then `/layouts/a.html`, `b.html`, `c.html` (prices are examples; `?api=fail` shows the API down).
- `npm test` covers the offer list, the bag, the subtotal and the checkout link.
- `npm run check:offers` fails while any offer code is a placeholder or the Naxe API does not return it. Run before a deploy.

| File | Role |
|---|---|
| `src/products.js` | the line: offer code, fallback name, size, label claim, image, colour |
| `src/offers.js` | one `PublicOffer` call per product, in parallel; a failure hides only that price |
| `src/bag.js` | quantities and subtotal (no subtotal if any price is missing) |
| `src/checkout.js` | `offers=CODE-QTY,CODE-QTY` link with campaign params and affiliate |
| `src/film.js`, `scripts/extract_frames.py` | film player and frame extraction, copied from the Jewel landing |

`public/fonts/tenor-sans-400.woff2` has its hinting removed: on Windows at normal density it turned "Óleo" into "Òleo".
