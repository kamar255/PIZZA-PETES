// Utilitaires du panier (stocké dans le localStorage, lu par la page Menu)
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
    quantity: Number(item.quantity) > 0 ? Number(item.quantity) : 1,
    sizeId: item.sizeId,
    sizeName: item.sizeName,
    doughId: item.doughId,
    doughName: item.doughName,
    toppingIds: toppings.map((t) => t.id),
    toppingNames: toppings.map((t) => t.name),
  };
};

// Ajouter des articles de commande au panier existant
export const addOrderItemsToCart = (items, forceQuantityOne = false) => {
  const saved = localStorage.getItem(CART_STORAGE_KEY);
  const cart = saved ? JSON.parse(saved) : [];

  if (!Array.isArray(cart)) {
    throw new Error("Format du panier invalide.");
  }

  const newItems = items.map((item, index) => {
    const cartItem = orderItemToCartItem(item, index);
    if (forceQuantityOne) cartItem.quantity = 1;
    return cartItem;
  });

  localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify([...cart, ...newItems])
  );
};
