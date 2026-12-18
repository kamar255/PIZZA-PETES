import api from "./api";

const orderService = {
  // Récupérer toutes les commandes (ADMIN)
  getAllOrders: async () => {
    const response = await api.get("/orders");
    return response.data;
  },

  // Récupérer les commandes prêtes (ADMIN et LIVREUR)
  getReadyOrders: async () => {
    const response = await api.get("/orders/status/READY");
    return response.data;
  },

  // Récupérer les commandes du client connecté (historique)
  getMyOrders: async () => {
    const response = await api.get("/orders/my-orders");
    return response.data;
  },

  // Récupérer les commandes favorites du client connecté
  getFavoriteOrders: async () => {
    const response = await api.get("/orders/favorites");
    return response.data;
  },

  // Ajouter / retirer une commande des favoris
  toggleFavorite: async (id) => {
    const response = await api.patch(`/orders/${id}/favorite`);
    return response.data;
  },

  // Récupérer la pizza favorite du client
  getFavoritePizza: async () => {
    const response = await api.get("/orders/favorite");
    return response.data;
  },

  // Récupérer une commande par son ID
  getOrderById: async (id) => {
    if (!id) {
      throw new Error("L'identifiant de la commande est obligatoire.");
    }

    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  // Créer une commande
  createOrder: async (orderData) => {
    if (!orderData) {
      throw new Error("Les informations de la commande sont obligatoires.");
    }

    const response = await api.post("/orders", orderData);
    return response.data;
  },

  // Modifier le statut d'une commande
  updateOrderStatus: async (id, status) => {
    if (!id || !status) {
      throw new Error("L'identifiant et le statut sont obligatoires.");
    }

    const response = await api.patch(
      `/orders/${id}/status`,
      null,
      { params: { status } }
    );

    return response.data;
  },

  // Récupérer les commandes prêtes pour livraison
  getReadyDeliveryOrders: async () => {
    const response = await api.get("/orders/delivery/ready");
    return response.data;
  },

  // Commencer une livraison
  startDelivery: async (id) => {
    const response = await api.patch(`/orders/${id}/start-delivery`);
    return response.data;
  },

  // Terminer une livraison
  completeDelivery: async (id) => {
    const response = await api.patch(`/orders/${id}/complete-delivery`);
    return response.data;
  },

  // Supprimer une commande
  deleteOrder: async (id) => {
    if (!id) {
      throw new Error("L'identifiant de la commande est obligatoire.");
    }

    const response = await api.delete(`/orders/${id}`);
    return response.data;
  },
};

export default orderService;