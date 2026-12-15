import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_ITEMS } from "../src/products.js";
import { createBag, subtotal, MAX_QUANTITY } from "../src/bag.js";
import { checkoutUrl } from "../src/checkout.js";
import { loadOffers } from "../src/offers.js";

// Mesma leitura do CheckoutPage do checkout: vírgula separa, quantidade depois do último hífen.
const parseLikeCheckout = (url) =>
  new URL(url).searchParams.get("offers").split(",").map((entry) => {
    const dash = entry.lastIndexOf("-");
    return { offer: entry.slice(0, dash), quantity: parseInt(entry.slice(dash + 1), 10) };
  });

test("o checkout lê de volta os mesmos itens e só os parâmetros de campanha", () => {
  const items = [{ offer: "AbC123", quantity: 2 }, { offer: "xYz789", quantity: 1 }];
  const url = checkoutUrl([...items, { offer: "zero", quantity: 0 }], "?utm_source=ig&affiliate=a%26b&foo=1");
  assert.deepEqual(parseLikeCheckout(url), items);
  const params = new URL(url).searchParams;
  assert.equal(params.get("utm_source"), "ig");
  assert.equal(params.get("affiliate"), "a&b");
  assert.equal(params.get("foo"), null);
});

test("nenhum código usa os separadores da lista, e todos são únicos", () => {
  for (const { offer } of ALL_ITEMS) assert.doesNotMatch(offer, /[,-]/);
  assert.equal(new Set(ALL_ITEMS.map((i) => i.offer)).size, ALL_ITEMS.length);
});

test("sacola respeita 0 e o teto", () => {
  const bag = createBag();
  bag.set("wish", 99);
  bag.set("glow", -1);
  assert.equal(bag.get("wish"), MAX_QUANTITY);
  assert.deepEqual(bag.entries(), [{ id: "wish", quantity: MAX_QUANTITY }]);
});

test("subtotal soma em centavos e some se faltar um preço", () => {
  const offers = new Map([["a", { status: "ready", price: 0.1 }], ["b", { status: "ready", price: 0.2 }], ["c", { status: "unavailable" }]]);
  assert.equal(subtotal([{ id: "a", quantity: 1 }, { id: "b", quantity: 1 }], offers), 0.3);
  assert.equal(subtotal([{ id: "a", quantity: 1 }, { id: "c", quantity: 1 }], offers), null);
});

test("um produto fora do ar ou lento não derruba os outros", async () => {
  const items = [{ id: "ok", offer: "OK" }, { id: "gone", offer: "GONE" }, { id: "slow", offer: "SLOW" }, { id: "free", offer: "FREE" }];
  const fetchImpl = (url, { signal }) => {
    if (url.endsWith("OK")) return Promise.resolve({ ok: true, json: async () => ({ productName: " Wish ", price: 10 }) });
    if (url.endsWith("FREE")) return Promise.resolve({ ok: true, json: async () => ({ productName: "x", price: 0 }) });
    if (url.endsWith("GONE")) return Promise.resolve({ ok: false, status: 404 });
    return new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
  };
  const offers = await loadOffers(items, { fetchImpl, timeoutMs: 30 });
  assert.deepEqual(offers.get("ok"), { status: "ready", name: "Wish", price: 10 });
  for (const id of ["gone", "slow", "free"]) assert.equal(offers.get(id).status, "unavailable");
});
