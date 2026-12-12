
import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Phone,
  Mail,
  CalendarDays,
  User,
  Truck,
  AlertCircle,
  CheckCircle
} from "lucide-react";

import orderService from "../../services/orderService";
import "./MesLivraisons.css";

function MesLivraisons() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Récupérer uniquement les commandes READY
  const fetchDeliveries = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      }

      setError("");

      const data = await orderService.getReadyOrders();

      if (!Array.isArray(data)) {
        throw new Error("Format des commandes invalide.");
      }

      const deliveries = data.filter(
        (order) =>
          order.status === "READY" &&
          order.orderType?.toUpperCase() === "DELIVERY"
      );

      setOrders(deliveries);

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

    const loadDeliveries = async () => {
      try {
        const data = await orderService.getReadyOrders();

        if (!Array.isArray(data)) {
          throw new Error("Format des commandes invalide.");
        }

        if (!cancelled) {
          const deliveries = data.filter(
            (order) =>
              order.status === "READY" &&
              order.orderType?.toUpperCase() === "DELIVERY"
          );

          setOrders(deliveries);
        }

      } catch (err) {
        console.error("Erreur de récupération :", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Impossible de récupérer les livraisons."
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDeliveries();

    return () => {
      cancelled = true;
    };
  }, []);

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
      </header>

      {/* STATISTIQUES */}
      <div className="deliveries-stats">
        <div className="delivery-stat-card">
          <div className="delivery-stat-icon">
            <Truck size={22} />
          </div>

          <div>
            <p>Livraisons prêtes</p>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="delivery-stat-card">
          <div className="delivery-stat-icon">
            <CheckCircle size={22} />
          </div>

          <div>
            <p>Statut</p>
            <h2 className="ready-status">READY</h2>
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
                    Prête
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

              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MesLivraisons;
