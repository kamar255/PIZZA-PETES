
import api from "./api";

const notificationService = {
  // Récupérer toutes les notifications
  getNotifications: async () => {
    const response = await api.get("/notifications");
    return response.data;
  },

  // Récupérer les notifications non lues
  getUnreadNotifications: async () => {
    const response = await api.get("/notifications/unread");
    return response.data;
  },

  // Marquer une notification comme lue
  markAsRead: async (id) => {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },
};

export default notificationService;
