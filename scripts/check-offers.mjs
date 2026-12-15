// Barra a publicação enquanto houver código provisório ou oferta que a Naxe não devolve.
import { ALL_ITEMS, isPlaceholder } from "../src/products.js";
import { loadOffers, formatPrice } from "../src/offers.js";

const offers = await loadOffers(ALL_ITEMS);
let failed = false;
for (const item of ALL_ITEMS) {
  const offer = offers.get(item.id);
  const ok = !isPlaceholder(item.offer) && offer.status === "ready";
  failed ||= !ok;
  console.log(`${ok ? "ok   " : "FALTA"} ${item.id.padEnd(6)} ${item.offer} ${ok ? `${offer.name} ${formatPrice(offer.price)}` : ""}`);
}
process.exitCode = failed ? 1 : 0;
