// A linha inteira num lugar só: código da oferta na Naxe, textos de reserva, imagem e âncora.
//
// O preço não fica aqui de propósito: ele vem da API (offers.js) e some se ela não responder.
// As promessas são só as que estão impressas no rótulo de cada produto.
//
// Códigos das ofertas "Preço base" da conta Aura Collection na Naxe (criadas em 16/12/2026).
// PROVISORIO_* não existe na Naxe (a rota responde 404 e o preço some); `npm run check:offers` barra.
// Um código nunca pode ter vírgula nem hífen: são os separadores da lista offers= do checkout.
export const PRODUCTS = [
  {
    id: "wish",
    offer: "VIOOSN",
    family: "splash",
    name: "Body Splash Wish",
    short: "Wish",
    size: "210 ml",
    claim: "Fragrância suave para uma pele mais perfumada.",
    image: "products/wish.webp",
    aura: "159, 179, 168",
  },
  {
    id: "halo",
    offer: "kWR80H",
    family: "splash",
    name: "Body Splash Halo",
    short: "Halo",
    size: "210 ml",
    claim: "Fragrância suave para uma pele mais perfumada.",
    image: "products/halo.webp",
    aura: "222, 194, 128",
  },
  {
    id: "glam",
    offer: "GEibAw",
    family: "splash",
    name: "Body Splash Glam",
    short: "Glam",
    size: "210 ml",
    claim: "Fragrância suave para uma pele mais perfumada.",
    image: "products/glam.webp",
    aura: "236, 156, 158",
  },
  {
    id: "bliss",
    offer: "7jX8KF",
    family: "splash",
    name: "Body Splash Bliss",
    short: "Bliss",
    size: "210 ml",
    claim: "Fragrância suave para uma pele mais perfumada.",
    image: "products/bliss.webp",
    aura: "166, 184, 214",
  },
  {
    id: "glow",
    offer: "vm6f5J",
    family: "oleo",
    name: "Óleo Corporal Glow",
    short: "Óleo Glow",
    size: "100 ml",
    claim: "Óleo hidratante com partículas de brilho dourado. Agite antes de usar.",
    image: "products/glow.webp",
    aura: "233, 190, 92",
  },
  {
    id: "creme",
    offer: "iz4pFt",
    family: "creme",
    name: "Creme Corporal Hidratante",
    short: "Creme",
    size: "200 g",
    claim: "Gel creme hidratante e nutritivo. Toque seco, pele perfumada.",
    image: "products/creme.webp",
    aura: "214, 209, 199",
  },
];

// Só para o protótipo do layout C (layouts/), que não foi escolhido: a página não mostra kit.
// Kit da Naxe: um produto com preço próprio que junta outros e baixa o estoque de cada um.
// A composição é fixa, então "um splash à escolha + óleo + creme" seriam quatro kits.
export const KIT = {
  id: "kit",
  offer: "PROVISORIO_KIT",
  name: "Coleção completa",
  short: "Coleção completa",
  contains: PRODUCTS.map((product) => product.id),
};

export const ALL_ITEMS = [...PRODUCTS, KIT];
export const isPlaceholder = (offer) => offer.startsWith("PROVISORIO");
export const productById = (id) => ALL_ITEMS.find((item) => item.id === id);
