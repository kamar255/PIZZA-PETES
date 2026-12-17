// Favoris persistés dans le navigateur, associés au compte connecté.
// Pour une synchronisation multi-appareils, il faudra un endpoint Favoris côté backend.
const getOwnerKey = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return user.id ?? user.email ?? "guest";
  } catch {
    return "guest";
  }
};
const storageKey = () => `pizza-petes-favorite-orders-${getOwnerKey()}`;
const read = () => {
  try { return JSON.parse(localStorage.getItem(storageKey()) || "[]"); }
  catch { return []; }
};
const favoriteOrderService = {
  getFavorites: () => read(),
  isFavorite: (id) => read().some((item) => String(item.id) === String(id)),
  add: (order) => {
    if (!order?.id) throw new Error("Commande invalide : identifiant absent.");
    const current = read();
    if (!current.some((item) => String(item.id) === String(order.id))) {
      localStorage.setItem(storageKey(), JSON.stringify([...current, order]));
    }
    return read();
  },
  remove: (id) => {
    const updated = read().filter((item) => String(item.id) !== String(id));
    localStorage.setItem(storageKey(), JSON.stringify(updated));
    return updated;
  },
};
export default favoriteOrderService;
