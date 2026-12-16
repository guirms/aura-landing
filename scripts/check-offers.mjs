// Barra a publicação enquanto houver código provisório ou oferta que a Naxe não devolve.
// Só os seis produtos: o kit existe apenas no protótipo do layout C, que não foi escolhido.
import { PRODUCTS, isPlaceholder } from "../src/products.js";
import { loadOffers, formatPrice } from "../src/offers.js";

const offers = await loadOffers(PRODUCTS);
let failed = false;
for (const item of PRODUCTS) {
  const offer = offers.get(item.id);
  const ok = !isPlaceholder(item.offer) && offer.status === "ready";
  failed ||= !ok;
  console.log(`${ok ? "ok   " : "FALTA"} ${item.id.padEnd(6)} ${item.offer} ${ok ? `${offer.name} ${formatPrice(offer.price)}` : ""}`);
}
process.exitCode = failed ? 1 : 0;
