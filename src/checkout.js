// Link do checkout da Naxe para um ou mais produtos.
//
// O checkout lê offers=CÓDIGO-QTD,CÓDIGO-QTD (a quantidade é o número depois do último hífen).
// Todas as ofertas precisam ser do mesmo negócio. As UTMs, os cliques de anúncio e o token de
// afiliado que chegarem na landing seguem junto, senão a venda aparece sem origem.
const CHECKOUT_URL = "https://checkout.naxe.com.br/checkout";
const FORWARDED_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "affiliate",
];

// items: [{ offer, quantity }]. Vírgula e hífen vão sem escape para o link ficar legível.
export function checkoutUrl(items, search = globalThis.location?.search ?? "") {
  const offers = items
    .filter(({ quantity }) => quantity > 0)
    .map(({ offer, quantity }) => `${encodeURIComponent(offer)}-${quantity}`)
    .join(",");

  const current = new URLSearchParams(search);
  const forwarded = new URLSearchParams();
  for (const param of FORWARDED_PARAMS) {
    const value = current.get(param);
    if (value) forwarded.set(param, value);
  }
  const extra = forwarded.toString();
  return `${CHECKOUT_URL}?offers=${offers}${extra ? `&${extra}` : ""}`;
}
