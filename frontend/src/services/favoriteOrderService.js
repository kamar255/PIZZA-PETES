// Favoris stockés en base de données (partagés entre web et mobile)
import orderService from "./orderService";

const favoriteOrderService = {
  // Liste des commandes favorites du client connecté
  getFavorites: () => orderService.getFavoriteOrders(),

  // Ajouter ou retirer une commande des favoris (bascule)
  toggle: (orderId) => orderService.toggleFavorite(orderId),
};

export default favoriteOrderService;
