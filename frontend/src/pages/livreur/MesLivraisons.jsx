import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Phone,
  Mail,
  CalendarDays,
  User,
  Truck,
  AlertCircle,
  CheckCircle,
  LogOut
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

import orderService from "../../services/orderService";
import ClientNotificationBell from "../../components/notification/ClientNotificationBell";
import "./MesLivraisons.css";

function MesLivraisons() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  // Déconnexion du livreur
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [success, setSuccess] = useState("");

  // Récupérer les commandes prêtes pour livraison
  const fetchDeliveries = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      }

      setError("");
      setSuccess("");

      const data = await orderService.getReadyDeliveryOrders();

      if (!Array.isArray(data)) {
        throw new Error("Format des commandes invalide.");
      }

      setOrders(data);
    } catch (err) {
      console.error("Erreur de récupération des livraisons :", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Impossible de récupérer les livraisons."
      );
      
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Chargement initial
useEffect(() => {
  let cancelled = false;

  orderService.getReadyDeliveryOrders()
    .then((data) => {
      if (cancelled) return;

      if (!Array.isArray(data)) {
        throw new Error("Format des commandes invalide.");
      }

      setOrders(data);
    })
    .catch((err) => {
      if (cancelled) return;

      console.error("Erreur de récupération :", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Impossible de récupérer les livraisons."
      );
    })
    .finally(() => {
      if (!cancelled) {
        setLoading(false);
      }
    });

  return () => {
    cancelled = true;
  };
}, []);

  // Commencer la livraison
  const handleStartDelivery = async (id) => {
    try {
      setUpdatingOrder(id);
      setError("");
      setSuccess("");

      await orderService.startDelivery(id);

      setOrders((prev) =>
        prev.map((order) =>
          order.id === id
            ? { ...order, status: "OUT_FOR_DELIVERY" }
            : order
        )
      );

      setSuccess(`La commande #${id} est maintenant en livraison.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Impossible de démarrer la livraison."
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  // Terminer la livraison
  const handleCompleteDelivery = async (id) => {
    try {
      setUpdatingOrder(id);
      setError("");
      setSuccess("");

      await orderService.completeDelivery(id);

      setOrders((prev) =>
        prev.filter((order) => order.id !== id)
      );

      setSuccess(`La commande #${id} a été livrée avec succès.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Impossible de terminer la livraison."
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  // Format de la date
  const formatDate = (date) => {
    if (!date) return "Date indisponible";

    return new Date(date).toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  // Nom du client
  const getCustomerName = (user) => {
    if (!user) return "Client inconnu";

    const fullName =
      `${user.firstName || ""} ${user.lastName || ""}`.trim();

    return fullName || user.email || "Client inconnu";
  };

  return (
    <div className="deliveries-page">

      {/* HEADER */}
      <header className="deliveries-header">
        <div>
          <div className="deliveries-eyebrow">
            <Truck size={17} />
            ESPACE LIVREUR
          </div>

          <h1>Mes livraisons</h1>

          <p>
            Consulte les commandes prêtes à être livrées.
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
          <ClientNotificationBell />

          <button
            className="deliveries-refresh"
            onClick={() => fetchDeliveries(true)}
            disabled={refreshing || loading}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "spinning" : ""}
            />

            {refreshing ? "Actualisation..." : "Actualiser"}
          </button>

          <button
            type="button"
            className="deliveries-refresh"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Déconnexion
          </button>
        </div>
      </header>

      {/* STATISTIQUES */}
      <div className="deliveries-stats">
        <div className="delivery-stat-card">
          <div className="delivery-stat-icon">
            <Truck size={22} />
          </div>

          <div>
            <p>Livraisons prêtes</p>
            <h2>{orders.filter(order => order.status === "READY").length}</h2>
          </div>
        </div>

        <div className="delivery-stat-card">
          <div className="delivery-stat-icon">
            <CheckCircle size={22} />
          </div>

          <div>
            <p>En livraison</p>
            <h2>
              {orders.filter(order => order.status === "OUT_FOR_DELIVERY").length}
            </h2>
          </div>
        </div>
      </div>

      {/* ERREUR */}
      {error && (
        <div className="deliveries-error">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* SUCCÈS */}
      {success && (
        <div className="deliveries-success">
          <CheckCircle size={20} />
          <span>{success}</span>
        </div>
      )}

      {/* CHARGEMENT */}
      {loading ? (
        <div className="deliveries-message">
          <RefreshCw size={28} className="spinning" />
          <p>Chargement des livraisons...</p>
        </div>

      ) : orders.length === 0 ? (

        /* AUCUNE LIVRAISON */
        <div className="deliveries-empty">
          <div className="deliveries-empty-icon">
            <Truck size={35} />
          </div>

          <h2>Aucune livraison disponible</h2>

          <p>
            Les commandes prêtes à être livrées apparaîtront ici.
          </p>

          <button
            onClick={() => fetchDeliveries(true)}
            className="deliveries-empty-button"
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
        </div>

      ) : (

        /* LISTE DES LIVRAISONS */
        <div className="deliveries-grid">
          {orders.map((order) => {
            const customer = order.user;

            return (
              <article
                key={order.id}
                className="delivery-card"
              >

                {/* COMMANDE */}
                <div className="delivery-card-header">
                  <div>
                    <span className="delivery-label">
                      COMMANDE
                    </span>

                    <h2>#{order.id}</h2>
                  </div>

                  <span className="delivery-status">
                    <CheckCircle size={14} />
                    {order.status === "READY"
                      ? "Prête"
                      : "En livraison"}
                  </span>
                </div>

                <div className="delivery-date">
                  <CalendarDays size={16} />
                  {formatDate(order.orderDate)}
                </div>

                <div className="delivery-separator" />

                {/* CLIENT */}
                <h3 className="delivery-section-title">
                  <User size={18} />
                  Informations du client
                </h3>

                <div className="delivery-info">
                  <User size={17} />
                  <span>{getCustomerName(customer)}</span>
                </div>

                <div className="delivery-info">
                  <Phone size={17} />

                  {customer?.phone ? (
                    <a href={`tel:${customer.phone}`}>
                      {customer.phone}
                    </a>
                  ) : (
                    <span>Téléphone non disponible</span>
                  )}
                </div>

                <div className="delivery-info">
                  <Mail size={17} />
                  <span>
                    {customer?.email || "Email non disponible"}
                  </span>
                </div>

                <div className="delivery-separator" />

                {/* ADRESSE */}
                <h3 className="delivery-section-title">
                  <Truck size={18} />
                  Adresse de livraison
                </h3>

                <div className="delivery-info">
                  <span>
                    {order.deliveryAddress || "Adresse non disponible"}
                  </span>
                </div>

                {/* DÉTAILS COMMANDE */}
                <h3 className="delivery-section-title">
                  Détails de la commande
                </h3>

                {order.items?.map((item, index) => (
                  <div className="delivery-info" key={index}>
                    <span>
                      {item.quantity} × {item.pizzaName}
                      {item.sizeName ? ` (${item.sizeName})` : ""}
                      <br />
                      Pâte : {item.doughName || "Non précisée"}
                      <br />
                      Garnitures :{" "}
                      {item.toppings?.length > 0
                        ? item.toppings.map((t) => t.name).join(", ")
                        : "aucune"}
                    </span>
                  </div>
                ))}

                <p className="delivery-total">
                  Total : {order.totalPrice} DT
                </p>

                {/* BOUTONS */}
                <div className="delivery-actions">

                  {order.status === "READY" && (
                    <button
                      className="delivery-start-button"
                      onClick={() => handleStartDelivery(order.id)}
                      disabled={updatingOrder === order.id}
                    >
                      <Truck size={17} />
                      {updatingOrder === order.id
                        ? "Mise à jour..."
                        : "En livraison"}
                    </button>
                  )}

                  {order.status === "OUT_FOR_DELIVERY" && (
                    <button
                      className="delivery-complete-button"
                      onClick={() => handleCompleteDelivery(order.id)}
                      disabled={updatingOrder === order.id}
                    >
                      <CheckCircle size={17} />
                      {updatingOrder === order.id
                        ? "Mise à jour..."
                        : "Livrée"}
                    </button>
                  )}

                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MesLivraisons;