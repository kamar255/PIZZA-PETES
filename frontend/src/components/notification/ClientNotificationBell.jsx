
import { useAuth } from "../../hooks/useAuth";
import NotificationBell from "./NotificationBell";
import "./ClientNotificationBell.css";

function ClientNotificationBell() {
  const { user, isAuthenticated } = useAuth();

  const role =
    typeof user?.role === "string"
      ? user.role
      : user?.role?.name;

  if (!isAuthenticated || role !== "CLIENT") {
    return null;
  }

  return (
    <div className="client-notification-position">
      <NotificationBell />
    </div>
  );
}

export default ClientNotificationBell;
