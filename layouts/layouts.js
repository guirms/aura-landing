// Protótipos das três formas de comprar, só para o dono escolher (não entram no build do site).
// Usam os módulos de verdade (produtos, ofertas, sacola, checkout) com uma API simulada:
//   ?api=fail  mostra a página com a API fora do ar.
import { PRODUCTS, KIT, productById, ALL_ITEMS } from "../src/products.js";
import { loadOffers, formatPrice } from "../src/offers.js";
import { createBag, subtotal, MAX_QUANTITY } from "../src/bag.js";
import { checkoutUrl } from "../src/checkout.js";

const EXAMPLE = { wish: 99.9, halo: 99.9, glam: 99.9, bliss: 99.9, glow: 89.9, creme: 79.9, kit: 499.9 };
const apiDown = new URLSearchParams(location.search).get("api") === "fail";
const fakeFetch = async (url) => {
  const item = ALL_ITEMS.find(({ offer }) => url.endsWith(offer));
  return { ok: !apiDown, status: apiDown ? 503 : 200, json: async () => ({ productName: item.name, price: EXAMPLE[item.id] }) };
};

const layout = document.body.dataset.layout;
const shop = document.getElementById("shop");
const splashes = PRODUCTS.filter(({ family }) => family === "splash");
const oil = productById("glow");
const cream = productById("creme");
let offers = new Map();
let chosen = productById("glam");

const price = (id) => `<span class="price" data-price="${id}"></span>`;
const photo = (item, extra = "") =>
  `<img src="/${item.image}" width="800" height="1052" alt="${item.name}" ${extra} />`;
const stepper = (id) => `
  <div class="buy" data-buy="${id}">
    <button type="button" class="btn add" data-add="${id}">Adicionar à sacola</button>
    <div class="qty" role="group" aria-label="Quantidade de ${productById(id).name}">
      <button type="button" data-step="-1" data-id="${id}" aria-label="Tirar um">−</button>
      <output></output>
      <button type="button" data-step="1" data-id="${id}" aria-label="Pôr mais um">+</button>
    </div>
  </div>`;
const names = () => `
  <div class="names" role="radiogroup" aria-label="Fragrância do body splash">
    ${splashes.map((s) => `<button type="button" role="radio" data-pick="${s.id}" style="--aura:${s.aura}"><i></i>${s.short}</button>`).join("")}
  </div>`;

const views = {
  a: () => `
    <section class="a">
      <div class="a-pick">
        <h1>Escolha a sua aura</h1>
        ${names()}
        <p class="claim" data-chosen="claim"></p>
        <p class="line"><span data-chosen="size"></span><span data-chosen="price"></span></p>
        <div data-chosen="buy"></div>
      </div>
      <figure class="glow" data-chosen="photo"></figure>
      <div class="a-side">
        ${[oil, cream].map((p) => `
          <article style="--aura:${p.aura}">
            <figure class="glow">${photo(p)}</figure>
            <div><h2>${p.name}</h2><p class="claim">${p.claim}</p>
            <p class="line"><span>${p.size}</span>${price(p.id)}</p>${stepper(p.id)}</div>
          </article>`).join("")}
      </div>
    </section>
    <aside class="bag" aria-live="polite">
      <p class="bag-items"></p><p class="bag-total"></p><a class="btn bag-go">Finalizar compra</a>
    </aside>`,
  b: () => `
    <section class="b">
      <div class="b-stage" aria-hidden="true">
        <figure class="glow" data-slot="splash"></figure>
        <figure class="glow" data-slot="glow" style="--aura:${oil.aura}">${photo(oil)}</figure>
        <figure class="glow" data-slot="creme" style="--aura:${cream.aura}">${photo(cream)}</figure>
      </div>
      <div class="b-panel">
        <h1>Monte o seu ritual</h1>
        <ol>
          <li><b>1</b><div><h2>Hidrate</h2><p class="claim">${cream.claim}</p></div>${toggle(cream)}</li>
          <li><b>2</b><div><h2>Ilumine</h2><p class="claim">${oil.claim}</p></div>${toggle(oil)}</li>
          <li class="wide"><b>3</b><div><h2>Perfume</h2><p class="claim">Body splash de 210 ml. Escolha a fragrância.</p>${names()}</div>${toggle({ id: "splash", name: "Body splash" })}</li>
        </ol>
        <p class="b-total"><span class="bag-items"></span><span class="bag-total"></span></p>
        <a class="btn bag-go">Comprar o meu ritual</a>
      </div>
    </section>`,
  c: () => `
    <section class="c">
      <div class="c-kit">
        <div class="c-row" aria-hidden="true">${PRODUCTS.map((p) => `<figure class="glow" style="--aura:${p.aura}">${photo(p)}</figure>`).join("")}</div>
        <div class="c-copy">
          <h1>Coleção completa</h1>
          <p class="claim">Os quatro body splashes, o óleo Glow e o creme hidratante num kit só.</p>
          <div class="c-buy">${price("kit")}<a class="btn" data-direct="kit">Comprar o kit</a></div>
        </div>
      </div>
      <h2 class="c-title">Ou leve um de cada vez</h2>
      <ul class="c-grid">
        ${PRODUCTS.map((p) => `
          <li style="--aura:${p.aura}"><figure class="glow">${photo(p, 'loading="lazy"')}</figure>
            <h3>${p.name}</h3><p class="line"><span>${p.size}</span>${price(p.id)}</p>
            <a class="btn quiet" data-direct="${p.id}">Comprar</a></li>`).join("")}
      </ul>
    </section>`,
};
function toggle(item) {
  return `<label class="switch"><input type="checkbox" checked data-toggle="${item.id}" aria-label="Levar ${item.name}" /><i></i>${price(item.id)}</label>`;
}

const bag = createBag(refresh);

function lines() {
  if (layout !== "b") return bag.entries();
  return [...document.querySelectorAll("[data-toggle]:checked")].map(({ dataset }) => ({
    id: dataset.toggle === "splash" ? chosen.id : dataset.toggle,
    quantity: 1,
  }));
}

function refresh() {
  document.body.style.setProperty("--aura", chosen.aura);
  document.querySelectorAll("[data-pick]").forEach((b) => b.setAttribute("aria-checked", b.dataset.pick === chosen.id));
  document.querySelectorAll("[data-price]").forEach((el) => {
    const offer = offers.get(el.dataset.price === "splash" ? chosen.id : el.dataset.price);
    el.dataset.state = offer?.status ?? "loading";
    el.textContent = offer?.status === "ready" ? formatPrice(offer.price) : "";
  });
  document.querySelectorAll("[data-buy]").forEach((box) => {
    const quantity = bag.get(box.dataset.buy);
    box.classList.toggle("in", quantity > 0);
    box.querySelector("output").textContent = quantity;
    box.querySelector('[data-step="1"]').disabled = quantity >= MAX_QUANTITY;
  });
  document.querySelectorAll("[data-direct]").forEach((a) => {
    a.href = checkoutUrl([{ offer: productById(a.dataset.direct).offer, quantity: 1 }]);
  });
  document.querySelectorAll("[data-slot]").forEach((slot) => {
    slot.classList.toggle("off", !document.querySelector(`[data-toggle="${slot.dataset.slot}"]`)?.checked);
  });

  const go = document.querySelector(".bag-go");
  if (!go) return;
  const current = lines();
  const total = current.length ? subtotal(current, offers) : null;
  document.querySelector(".bag-items").textContent = current.length
    ? current.map(({ id, quantity }) => `${quantity > 1 ? `${quantity} ` : ""}${productById(id).short}`).join(", ")
    : "Nada escolhido ainda";
  document.querySelector(".bag-total").textContent = total === null ? "" : formatPrice(total);
  document.querySelector(".bag")?.classList.toggle("empty", !current.length);
  if (current.length) go.href = checkoutUrl(current.map(({ id, quantity }) => ({ offer: productById(id).offer, quantity })));
  else go.removeAttribute("href");
}

// Troca de fragrância: foto, texto e luz da página mudam juntos.
function pick(id) {
  chosen = productById(id);
  const set = (key, html) => {
    const el = document.querySelector(`[data-chosen="${key}"]`);
    if (el) el.innerHTML = html;
  };
  set("claim", chosen.claim);
  set("size", chosen.size);
  set("price", price(chosen.id));
  set("buy", stepper(chosen.id));
  set("photo", photo(chosen));
  const slot = document.querySelector('[data-slot="splash"]');
  if (slot) slot.innerHTML = photo(chosen);
  refresh();
}

shop.innerHTML = views[layout]();
shop.addEventListener("click", ({ target }) => {
  const button = target.closest("button");
  if (!button) return;
  const { pick: picked, add, step, id } = button.dataset;
  if (picked) pick(picked);
  if (add) bag.set(add, 1);
  if (step) bag.set(id, bag.get(id) + Number(step));
});
shop.addEventListener("change", refresh);
// Setas trocam a fragrância, como num grupo de opções comum.
shop.addEventListener("keydown", (event) => {
  const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!move || !event.target.dataset.pick) return;
  event.preventDefault();
  const next = splashes[(splashes.indexOf(chosen) + move + splashes.length) % splashes.length];
  pick(next.id);
  document.querySelector(`[data-pick="${next.id}"]`).focus();
});
pick(chosen.id);
offers = await loadOffers(layout === "c" ? [...PRODUCTS, KIT] : PRODUCTS, { fetchImpl: fakeFetch });
refresh();
document.documentElement.dataset.ready = "";
window.__shop = { bag, pick };
