import { useEffect, useState, useCallback} from "react";
import { Bell, CheckCheck, X, Clock } from "lucide-react";

import notificationService from "../../services/notificationService";
import "./NotificationBell.css";

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Charger les notifications
const fetchNotifications = useCallback(async () => {
  try {
    setLoading(true);
    setError("");

    const [allData, unreadData] = await Promise.all([
      notificationService.getNotifications(),
      notificationService.getUnreadNotifications()
    ]);

    setNotifications(Array.isArray(allData) ? allData : []);
    setUnreadCount(Array.isArray(unreadData) ? unreadData.length : 0);
  } catch (err) {
    console.error("Erreur notifications :", err);
    setError("Impossible de charger les notifications.");
  } finally {
    setLoading(false);
  }
}, []);

 useEffect(() => {
    const first = setTimeout(fetchNotifications, 0);
    const timer = setInterval(fetchNotifications, 30000);

    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [fetchNotifications]);

  // Marquer une notification comme lue
  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === id
            ? { ...notification, read: true }
            : notification
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Erreur lecture notification :", err);
      setError("Impossible de marquer la notification comme lue.");
    }
  };

  return (
    <div className="notification-container">
      <button
        type="button"
        className="notification-bell"
        onClick={() => {
          setIsOpen((prev) => !prev);
          if (!isOpen) fetchNotifications();
        }}
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <span>{unreadCount} non lue(s)</span>
            </div>

            <button
              type="button"
              className="notification-close"
              onClick={() => setIsOpen(false)}
              aria-label="Fermer"
            >
              <X size={18} />
            </button>
          </div>

          {error && (
            <p className="notification-error">{error}</p>
          )}

          {loading ? (
            <div className="notification-empty">
              Chargement...
            </div>
          ) : notifications.length === 0 ? (
            <div className="notification-empty">
              <Bell size={25} />
              <p>Aucune notification</p>
            </div>
          ) : (
            <div className="notification-list">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification-item ${
                    notification.read ? "is-read" : "is-unread"
                  }`}
                >
                  <div className="notification-item-content">
                    <p>{notification.message}</p>

                    <span className="notification-date">
                      <Clock size={13} />
                      {notification.createdAt
                        ? new Date(notification.createdAt).toLocaleString("fr-FR")
                        : ""}
                    </span>
                  </div>

                  {!notification.read && (
                    <button
                      type="button"
                      className="notification-read-button"
                      onClick={() => handleMarkAsRead(notification.id)}
                      title="Marquer comme lue"
                      aria-label="Marquer comme lue"
                    >
                      <CheckCheck size={17} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;