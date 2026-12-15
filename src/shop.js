// A loja da página: escolha da fragrância, quantidades, preços ao vivo e sacola.
//
// O mesmo produto aparece em mais de um lugar (na cena dele e na loja). Cada lugar só tem um
// data-buy / data-price / data-offer-name com o id; aqui tudo é preenchido a partir da sacola e
// das ofertas, então os dois lugares andam sempre juntos.
import { PRODUCTS, productById } from "./products.js";
import { loadOffers, formatPrice } from "./offers.js";
import { createBag, subtotal, MAX_QUANTITY } from "./bag.js";
import { checkoutUrl } from "./checkout.js";

const $ = (id) => document.getElementById(id);
const splashes = PRODUCTS.filter(({ family }) => family === "splash");
const offers = new Map();
let chosen = productById("glam");
const bag = createBag(refresh);

function mountBuy(box, id) {
  const { name } = productById(id);
  box.dataset.buy = id;
  box.innerHTML = `
    <button type="button" class="btn add" data-add="${id}">Adicionar à sacola</button>
    <div class="qty" role="group" aria-label="Quantidade de ${name}">
      <button type="button" data-step="-1" data-id="${id}" aria-label="Tirar um">−</button>
      <output></output>
      <button type="button" data-step="1" data-id="${id}" aria-label="Adicionar mais um">+</button>
    </div>`;
}

// Troca de fragrância: foto, texto, preço e luz da loja mudam juntos.
function pick(id) {
  chosen = productById(id);
  $("comprar").style.setProperty("--aura", chosen.aura);
  $("chosen-claim").textContent = chosen.claim;
  $("chosen-size").textContent = chosen.size;
  $("chosen-price").dataset.price = chosen.id;
  mountBuy($("chosen-buy"), chosen.id);
  document.querySelectorAll("#chosen-photo img").forEach((img) => img.classList.toggle("on", img.dataset.id === id));
  document.querySelectorAll("#names button").forEach((button) => {
    const on = button.dataset.pick === id;
    button.setAttribute("aria-checked", String(on));
    button.tabIndex = on ? 0 : -1;
  });
  refresh();
}

function refresh() {
  document.querySelectorAll("[data-price]").forEach((el) => {
    const offer = offers.get(el.dataset.price);
    el.dataset.state = offer?.status ?? "loading";
    el.textContent = offer?.status === "ready" ? formatPrice(offer.price) : "";
  });

  document.querySelectorAll("[data-buy]").forEach((box) => {
    const quantity = bag.get(box.dataset.buy);
    box.classList.toggle("in", quantity > 0);
    box.querySelector("output").textContent = quantity;
    box.querySelector('[data-step="1"]').disabled = quantity >= MAX_QUANTITY;
  });

  const entries = bag.entries();
  const total = entries.length ? subtotal(entries, offers) : null;
  $("bag").hidden = !entries.length;
  document.body.classList.toggle("has-bag", entries.length > 0);
  $("bag-items").textContent = entries
    .map(({ id, quantity }) => `${quantity > 1 ? `${quantity} ` : ""}${productById(id).short}`)
    .join(", ");
  $("bag-total").textContent = total === null ? "" : formatPrice(total);
  $("bag-go").href = entries.length
    ? checkoutUrl(entries.map(({ id, quantity }) => ({ offer: productById(id).offer, quantity })))
    : "#comprar";
}

export function startShop() {
  $("names").innerHTML = splashes
    .map((s) => `<button type="button" role="radio" data-pick="${s.id}" style="--aura: ${s.aura}"><i></i>${s.short}</button>`)
    .join("");
  // As quatro fotos ficam montadas, uma sobre a outra: a troca é uma fusão, sem piscar.
  $("chosen-photo").innerHTML = splashes
    .map((s) => `<img src="${import.meta.env.BASE_URL}${s.image}" data-id="${s.id}" width="800" height="1052" alt="${s.name}" loading="lazy" />`)
    .join("");
  document.querySelectorAll("[data-buy]").forEach((box) => mountBuy(box, box.dataset.buy));
  pick(chosen.id);

  document.addEventListener("click", ({ target }) => {
    const el = target.closest("[data-pick], [data-add], [data-step]");
    if (!el) return;
    const { pick: picked, add, step, id } = el.dataset;
    if (picked) pick(picked);
    // O botão clicado some (vira o contador, ou volta a ser botão): o foco do teclado vai junto.
    if (add) {
      bag.set(add, 1);
      el.parentElement.querySelector('[data-step="1"]').focus();
    }
    if (step) {
      const box = el.closest("[data-buy]");
      bag.set(id, bag.get(id) + Number(step));
      if (!bag.get(id)) box.querySelector(".add").focus();
    }
  });

  // Setas trocam a fragrância, como em qualquer grupo de opções.
  $("names").addEventListener("keydown", (event) => {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const next = splashes[(splashes.indexOf(chosen) + move + splashes.length) % splashes.length];
    pick(next.id);
    document.querySelector(`#names [data-pick="${next.id}"]`).focus();
  });

  return loadOffers(PRODUCTS, {
    onOffer(item, offer) {
      offers.set(item.id, offer);
      if (offer.name) {
        document.querySelectorAll(`[data-offer-name="${item.id}"]`).forEach((el) => {
          el.textContent = offer.name;
        });
      }
      refresh();
    },
  });
}
