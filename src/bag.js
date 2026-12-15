// Sacola da landing: só guarda quantidades. Quem cobra é o checkout da Naxe.
// Teto por produto escolhido por nós; a API recusa carrinho acima do estoque, então ele precisa
// caber no estoque de cada oferta.
export const MAX_QUANTITY = 5;

export function createBag(onChange) {
  const quantities = new Map();
  return {
    get: (id) => quantities.get(id) ?? 0,
    set(id, quantity) {
      const next = Math.min(MAX_QUANTITY, Math.max(0, Math.trunc(quantity) || 0));
      if (next) quantities.set(id, next);
      else quantities.delete(id);
      onChange?.();
    },
    entries: () => [...quantities].map(([id, quantity]) => ({ id, quantity })),
    count: () => [...quantities.values()].reduce((sum, quantity) => sum + quantity, 0),
  };
}

// Soma em centavos dos preços que a API devolveu. Se faltar o preço de um item da sacola, não há
// subtotal (null): melhor nenhum número do que um errado. Frete e descontos são do checkout.
export function subtotal(entries, offers) {
  let cents = 0;
  for (const { id, quantity } of entries) {
    const offer = offers.get(id);
    if (offer?.status !== "ready") return null;
    cents += Math.round(offer.price * 100) * quantity;
  }
  return cents / 100;
}
