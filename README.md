# aura-landing

Scroll-driven landing for **Aura Collection** (four body splashes, a body oil and a body cream), in the mould of
`../jewel-sciences`. Planning notes, storyboard and prompts: `../../scopes/aura-scroll-landing/scope.md`.

**Status (17/12/2026, live at https://auracollectioncosmeticos.com.br):** the page is built with layout A (fragrance selector + bag) over the real **vertical film**
(phones, tracked, rebuilt with `npm run frames:portrait`; Glam spins, opens and sprays, the cream tube opens and pours) and a **horizontal film** (tracked)
made from the same frames: the studio is extended to the sides and the product sits on the right, rebuilt with
`open/build_wide.py` in the planning folder (about 10 min). Offer codes are the real "Preço base" offers of the Aura Collection business on Naxe.

- `npm run build`, then `npx vite preview --port 4183` and `python ../../scopes/aura-scroll-landing/validate.py` (screens,
  Chromium and WebKit, API up and down, contrast, bag link).
- `npm run dev`, then `/layouts/a.html`, `b.html`, `c.html` (prices are examples; `?api=fail` shows the API down).
- `npm test` covers the offer list, the bag, the subtotal and the checkout link.
- `npm run check:offers` fails while any offer code is a placeholder or the Naxe API does not return it. The deploy
  workflow runs it (with `npm test`) before the build, so placeholders never reach the site.
- Deploy: `.github/workflows/deploy.yml` (push on `main`) builds and runs `scripts/deploy.sh` (S3 + CloudFront, same
  cache rules as the Jewel landing). Bucket, distribution, role and address are variables of the GitHub environment
  `production`: `S3_BUCKET`, `DISTRIBUTION_ID`, `AWS_ROLE_ARN`, `SITE_URL`. The AWS side (zone, certificate, bucket,
  distribution, role) is recorded in `../../scopes/aura-scroll-landing/aws/`.

| File | Role |
|---|---|
| `src/products.js` | the line: offer code, fallback name, size, label claim, image, colour |
| `src/offers.js` | one `PublicOffer` call per product, in parallel; a failure hides only that price |
| `src/bag.js` | quantities and subtotal (no subtotal if any price is missing) |
| `src/checkout.js` | `offers=CODE-QTY,CODE-QTY` link with campaign params and affiliate |
| `src/shop.js` | fragrance selector, live prices and the bag on the page |
| `src/main.js` | film tied to the scroll (`data-key` anchors, focus and lift per scene) |
| `src/film.js`, `scripts/extract_frames.py` | film player and frame extraction, copied from the Jewel landing |

`public/fonts/tenor-sans-400.woff2` has its hinting removed: on Windows at normal density it turned "Óleo" into "Òleo".
