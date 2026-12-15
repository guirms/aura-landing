// Nome e preço de cada oferta, lidos da Naxe quando a página abre: uma chamada por produto, em
// paralelo. É a mesma regra da landing da Jewel, por produto: enquanto a resposta não chega, o
// preço fica em "loading"; se ela falhar ou passar de 8 s, vira "unavailable" e o preço some.
// Um produto fora do ar não derruba o preço dos outros, e nenhum valor fica escrito no site.
const OFFER_API = "https://api-naxe-production-ed29da775ae2.herokuapp.com/Client/PublicOffer/";
export const TIMEOUT_MS = 8000;

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const formatPrice = (value) => brl.format(value);

async function fetchOffer(code, fetchImpl, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(OFFER_API + encodeURIComponent(code), { signal: controller.signal });
    if (!response.ok) throw new Error(`offer ${response.status}`);
    const { productName, price } = await response.json();
    if (typeof price !== "number" || !(price > 0)) throw new Error("offer without price");
    return { status: "ready", name: typeof productName === "string" ? productName.trim() : "", price };
  } catch {
    return { status: "unavailable" };
  } finally {
    clearTimeout(timer);
  }
}

// onOffer(item, offer) roda assim que cada resposta chega, sem esperar a mais lenta.
export async function loadOffers(items, { onOffer, fetchImpl = fetch, timeoutMs = TIMEOUT_MS } = {}) {
  const offers = new Map();
  await Promise.all(
    items.map(async (item) => {
      const offer = await fetchOffer(item.offer, fetchImpl, timeoutMs);
      offers.set(item.id, offer);
      onOffer?.(item, offer);
    }),
  );
  return offers;
}
