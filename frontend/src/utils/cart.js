// Utilitaires du panier (stocké dans le localStorage, lu par la page Menu)
import pizzaService from "../services/pizzaService";
import sizeService from "../services/sizeService";
import doughService from "../services/doughService";
import toppingService from "../services/toppingService";

export const CART_STORAGE_KEY = "pizza-petes-cart";

// Transformer un article de commande (DTO backend) en article de panier
export const orderItemToCartItem = (item, index = 0) => {
  const toppings = Array.isArray(item.toppings) ? item.toppings : [];

  return {
    id: `custom-${Date.now()}-${index}`,
    pizzaId: item.pizzaId,
    name: item.pizzaName,
    imageUrl: item.imageUrl,
    price: Number(item.unitPrice || 0),
    quantity: Math.min(Number(item.quantity) > 0 ? Number(item.quantity) : 1, 20),
    sizeId: item.sizeId,
    sizeName: item.sizeName,
    doughId: item.doughId,
    doughName: item.doughName,
    toppingIds: toppings.map((t) => t.id),
    toppingNames: toppings.map((t) => t.name),
  };
};

// Recalculer le prix d'un article avec les tarifs actuels
const withCurrentPrice = (item, { pizzas, sizes, doughs, toppings }) => {
  const pizza = pizzas.find((p) => p.id === item.pizzaId);
  const size = sizes.find((s) => s.id === item.sizeId);
  const dough = doughs.find((d) => d.id === item.doughId);
  const selected = (item.toppings || []).map((t) =>
    toppings.find((x) => x.id === t.id)
  );

  if (!pizza || !size || !dough || selected.some((t) => !t)) {
    throw new Error(
      `« ${item.pizzaName} » n'est plus disponible avec cette composition.`
    );
  }

  const unitPrice = selected.reduce(
    (total, t) => total + Number(t.price || 0),
    Number(pizza.price || 0) +
      Number(size.extraPrice || 0) +
      Number(dough.extraPrice || 0)
  );

  return { ...item, unitPrice };
};

// Ajouter des articles de commande au panier existant
export const addOrderItemsToCart = async (items, forceQuantityOne = false) => {
  const [pizzas, sizes, doughs, toppings] = await Promise.all([
    pizzaService.getAvailablePizzas(),
    sizeService.getAvailableSizes(),
    doughService.getAvailableDoughs(),
    toppingService.getAvailableToppings(),
  ]);
  const catalog = { pizzas, sizes, doughs, toppings };

  const newItems = items.map((item, index) => {
    const cartItem = orderItemToCartItem(withCurrentPrice(item, catalog), index);
    if (forceQuantityOne) cartItem.quantity = 1;
    return cartItem;
  });

  const saved = localStorage.getItem(CART_STORAGE_KEY);
  const cart = saved ? JSON.parse(saved) : [];

  if (!Array.isArray(cart)) {
    throw new Error("Format du panier invalide.");
  }

  localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify([...cart, ...newItems])
  );
};