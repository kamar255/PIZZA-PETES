import { useCallback, useEffect, useState } from "react";
import {
  Eye,
  RefreshCw,
  Trash2,
  X,
  ShoppingBag,
  Clock,
  ChefHat,
  CheckCircle,
  MapPin,
  User,
  CalendarDays,
  CreditCard,
} from "lucide-react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";
import Loader from "../../components/common/Loader";
import orderService from "../../services/orderService";


import "./ManageOrders.css";
const isPickupOrder = (orderType) =>
  String(orderType || "").toUpperCase().includes("PICKUP");

// Retour possible d'une étape pour corriger une erreur (mêmes règles que le serveur)
const getCorrectionStatus = (order) => {
  const previous = {
    CONFIRMED: "PENDING",
    PREPARING: "CONFIRMED",
    READY: "PREPARING",
    OUT_FOR_DELIVERY: "READY",
    DELIVERED: isPickupOrder(order?.orderType) ? "READY" : "OUT_FOR_DELIVERY",
    CANCELLED: "PENDING",
  };

  return previous[order?.status];
};

// Statut actuel + étapes suivantes + correction (mêmes règles que le serveur)
const getStatusesForOrder = (order) => {
  const beforeHandOver = isPickupOrder(order?.orderType)
    ? "DELIVERED"
    : "OUT_FOR_DELIVERY";

  const nextStatuses = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PREPARING", "CANCELLED"],
    PREPARING: ["READY", "CANCELLED"],
    READY: [beforeHandOver, "CANCELLED"],
    OUT_FOR_DELIVERY: ["DELIVERED", "CANCELLED"],
    DELIVERED: [],
    CANCELLED: [],
  };

  const current = order?.status || "PENDING";

  const correction = getCorrectionStatus(order);

  return [
    current,
    ...(nextStatuses[current] || []),
    ...(correction ? [correction] : []),
  ];
};

// Libellé du statut selon le type de commande
const getStatusLabel = (status, orderType) =>
  status === "DELIVERED" && isPickupOrder(orderType)
    ? "Récupérée"
    : STATUS_LABELS[status] || status;

const STATUS_LABELS = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  PREPARING: "En préparation",
  READY: "Prête",
  OUT_FOR_DELIVERY: "En livraison",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};

const STATUS_COLORS = {
  PENDING: { background: "#f8ecd4", color: "#a87524" },
  CONFIRMED: { background: "#e5edf8", color: "#416c9f" },
  PREPARING: { background: "#fbe8df", color: "#c45132" },
  READY: { background: "#eee8f7", color: "#7956a5" },
  OUT_FOR_DELIVERY: { background: "#e2eeee", color: "#347979" },
  DELIVERED: { background: "#e4eee3", color: "#527b4d" },
  CANCELLED: { background: "#f7e4e2", color: "#b84c45" },
};

function getCustomerName(user) {
  if (!user) return "Client inconnu";

  const name = [user.firstName, user.lastName]
    .filter(Boolean)
    .join(" ");

  return name || user.email || "Client inconnu";
}

function formatPrice(price) {
  const amount = Number(price);

  return Number.isFinite(amount)
    ? `${amount.toFixed(2)} DT`
    : "0,00 DT";
}

function formatDate(date) {
  if (!date) return "Date inconnue";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date invalide";
  }

  return parsedDate.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getErrorMessage(err, fallback) {
  return err.response?.data?.message || err.message || fallback;
}

function getOrderTypeLabel(type) {
  if (!type) return "Non précisé";

  const normalized = String(type).toUpperCase();

  if (normalized.includes("DELIVERY")) return "Livraison";
  if (
    normalized.includes("PICKUP") ||
    normalized.includes("RETRAIT")
  ) {
    return "À emporter";
  }

  return type;
}

function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [deletingOrderId, setDeletingOrderId] = useState(null);

  const fetchOrders = useCallback(async () => {
    const response = await orderService.getAllOrders();

    if (!Array.isArray(response)) {
      throw new Error("Format de commandes invalide.");
    }

    setOrders(response);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initializeOrders = async () => {
      try {
        const response = await orderService.getAllOrders();

        if (isMounted) {
          if (!Array.isArray(response)) {
            throw new Error("Format de commandes invalide.");
          }

          setOrders(response);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            getErrorMessage(
              err,
              "Impossible de charger les commandes."
            )
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initializeOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setError("");
      await fetchOrders();
    } catch (err) {
      setError(
        getErrorMessage(err, "Impossible d'actualiser les commandes.")
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId);
      setError("");

      const updatedOrder = await orderService.updateOrderStatus(
        orderId,
        newStatus
      );

      setOrders((previous) =>
        previous.map((order) =>
          order.id === orderId
            ? {
                ...order,
                ...(updatedOrder || {}),
                status: updatedOrder?.status || newStatus,
              }
            : order
        )
      );

      if (selectedOrder?.id === orderId) {
        setSelectedOrder((previous) => ({
          ...previous,
          ...(updatedOrder || {}),
          status: updatedOrder?.status || newStatus,
        }));
      }
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Impossible de modifier le statut."
        )
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleDelete = async (orderId) => {
    if (
      !window.confirm(
        "Voulez-vous vraiment supprimer cette commande ?"
      )
    ) {
      return;
    }

    try {
      setDeletingOrderId(orderId);
      setError("");

      await orderService.deleteOrder(orderId);

      setOrders((previous) =>
        previous.filter((order) => order.id !== orderId)
      );

      if (selectedOrder?.id === orderId) {
        setSelectedOrder(null);
      }
    } catch (err) {
      setError(
        getErrorMessage(err, "Impossible de supprimer la commande.")
      );
    } finally {
      setDeletingOrderId(null);
    }
  };

  const pendingCount = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const preparingCount = orders.filter(
    (order) => order.status === "PREPARING"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  if (loading) {
    return (
      <Loader message="Chargement des commandes..." fullScreen />
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminNavbar title="Gestion des commandes" />

        <main className="admin-content">

          <div className="admin-orders-page">

            <div className="admin-orders-heading">
              <div>
                <h1>Gestion des commandes</h1>
                <p>
                  Suivez les commandes et leur progression.
                </p>
              </div>

              <button
                type="button"
                className="orders-refresh"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? "animate-spin" : ""}
                />
                {refreshing ? "Actualisation..." : "Actualiser"}
              </button>
            </div>

            {error && (
              <div className="orders-error" role="alert">
                {error}
              </div>
            )}

            {/* Statistiques sans grandes cartes */}
            <div className="orders-stats">

              <div className="orders-stat">
                <ShoppingBag className="orders-stat-icon" size={23} />
                <div>
                  <span>Total commandes</span>
                  <strong>{orders.length}</strong>
                </div>
              </div>

              <div className="orders-stat">
                <Clock
                  className="orders-stat-icon"
                  size={23}
                />
                <div>
                  <span>En attente</span>
                  <strong>{pendingCount}</strong>
                </div>
              </div>

              <div className="orders-stat">
                <ChefHat
                  className="orders-stat-icon"
                  size={23}
                />
                <div>
                  <span>En préparation</span>
                  <strong>{preparingCount}</strong>
                </div>
              </div>

              <div className="orders-stat">
                <CheckCircle
                  className="orders-stat-icon"
                  size={23}
                />
                <div>
                  <span>Livrées</span>
                  <strong>{deliveredCount}</strong>
                </div>
              </div>

            </div>

            {/* Tableau */}
            <section className="orders-table-section">

              <div className="orders-table-heading">
                <div>
                  <h2>Liste des commandes</h2>
                  <p>Consultez les détails et gérez les statuts.</p>
                </div>

                <span className="orders-count">
                  {orders.length} commande(s)
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="orders-empty">
                  <ShoppingBag size={36} />
                  <h3>Aucune commande disponible</h3>
                  <p>Les nouvelles commandes apparaîtront ici.</p>
                </div>
              ) : (
                <div className="orders-table-scroll">
                  <table className="orders-table">
                    <thead>
                      <tr>
                        <th>N°</th>
                        <th>Client</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Type</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders.map((order) => {
                        const status = order.status || "PENDING";
                        const colors =
                          STATUS_COLORS[status] ||
                          STATUS_COLORS.PENDING;

                        return (
                          <tr key={order.id}>
                            <td>
                              <span className="orders-number">
                                #{order.id}
                              </span>
                            </td>

                            <td className="orders-customer">
                              <strong>
                                {getCustomerName(order.user)}
                              </strong>
                              <span>
                                {order.user?.email || "Email inconnu"}
                              </span>
                            </td>

                            <td>{formatDate(order.orderDate)}</td>

                            <td>
                              <strong style={{ color: "#40372e" }}>
                                {formatPrice(order.totalPrice)}
                              </strong>
                            </td>

                            <td>
                              {getOrderTypeLabel(order.orderType)}
                            </td>

                            <td>
                              <span
                                className="orders-status"
                                style={{
                                  background: colors.background,
                                  color: colors.color,
                                }}
                              >
                                {getStatusLabel(status, order.orderType)}
                              </span>

                              <select
                                className="orders-status-select"
                                value={status}
                                onChange={(event) =>
                                  handleStatusChange(
                                    order.id,
                                    event.target.value
                                  )
                                }
                                disabled={
                                  updatingOrderId === order.id ||
                                  deletingOrderId === order.id
                                }
                                aria-label={`Modifier le statut de la commande ${order.id}`}
                              >
                                {getStatusesForOrder(order).map((itemStatus) => (
                                  <option
                                    key={itemStatus}
                                    value={itemStatus}
                                  >
                                    {itemStatus === getCorrectionStatus(order)
                                      ? `↩ Corriger : ${getStatusLabel(itemStatus, order.orderType)}`
                                      : getStatusLabel(itemStatus, order.orderType)}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td>
                              <div className="orders-actions">
                                <button
                                  type="button"
                                  className="orders-action"
                                  onClick={() =>
                                    setSelectedOrder(order)
                                  }
                                  title="Voir les détails"
                                  aria-label={`Voir la commande ${order.id}`}
                                >
                                  <Eye size={15} />
                                </button>

                                <button
                                  type="button"
                                  className="orders-action delete"
                                  onClick={() => handleDelete(order.id)}
                                  disabled={
                                    deletingOrderId === order.id ||
                                    updatingOrderId === order.id
                                  }
                                  title="Supprimer"
                                  aria-label={`Supprimer la commande ${order.id}`}
                                >
                                  {deletingOrderId === order.id ? (
                                    <RefreshCw
                                      size={14}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Trash2 size={15} />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {/* Fenêtre de détails */}
      {selectedOrder && (
        <div
          className="order-details-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-details"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
          >
            <div className="order-details-header">
              <div>
                <small>DÉTAILS DE LA COMMANDE</small>
                <h2 id="order-details-title">
                  Commande #{selectedOrder.id}
                </h2>
              </div>

              <button
                type="button"
                className="order-details-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Fermer"
              >
                <X size={17} />
              </button>
            </div>

            <div className="order-details-grid">
              <div className="order-detail-item">
                <User size={16} />
                <div>
                  <span>Client</span>
                  <strong>
                    {getCustomerName(selectedOrder.user)}
                  </strong>
                </div>
              </div>

              <div className="order-detail-item">
                <CalendarDays size={16} />
                <div>
                  <span>Date</span>
                  <strong>{formatDate(selectedOrder.orderDate)}</strong>
                </div>
              </div>

              <div className="order-detail-item">
                <ShoppingBag size={16} />
                <div>
                  <span>Type de commande</span>
                  <strong>
                    {getOrderTypeLabel(selectedOrder.orderType)}
                  </strong>
                </div>
              </div>

              <div className="order-detail-item">
                <CreditCard size={16} />
                <div>
                  <span>Montant total</span>
                  <strong style={{ color: "#a47b42" }}>
                    {formatPrice(selectedOrder.totalPrice)}
                  </strong>
                </div>
              </div>
            </div>

            <section className="order-detail-section">
              <h3>Coordonnées du client</h3>

              <p>
                Email :{" "}
                {selectedOrder.user?.email || "Non renseigné"}
              </p>

              <p>
                Téléphone :{" "}
                {selectedOrder.user?.phone || "Non renseigné"}
              </p>
            </section>

            <section className="order-detail-section">
              <h3>
                <MapPin
                  size={14}
                  style={{
                    marginRight: 7,
                    verticalAlign: "middle",
                    color: "#ae854b",
                  }}
                />
                Livraison / Retrait
              </h3>

              <p>
                {selectedOrder.deliveryAddress ||
                  "Aucune adresse renseignée"}
              </p>
            </section>

            <section className="order-detail-section">
              <h3>Articles commandés</h3>

              {Array.isArray(selectedOrder.items) &&
              selectedOrder.items.length > 0 ? (
                selectedOrder.items.map((item, index) => (
                  <div
                    className="order-detail-product"
                    key={
                      item.id ||
                      `${item.pizzaId || item.pizzaName}-${index}`
                    }
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.pizzaName || "Pizza"}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="order-product-placeholder">
                        <ShoppingBag size={22} />
                      </div>
                    )}

                    <div className="order-product-info">
                      <strong>{item.pizzaName || "Pizza"}</strong>

                      <p>
                        Taille : {item.sizeName || "Non précisée"}
                      </p>

                      <p>
                        Pâte : {item.doughName || "Non précisée"}
                      </p>

                      {Array.isArray(item.toppings) &&
                        item.toppings.length > 0 && (
                          <p>
                            Garnitures :{" "}
                            {item.toppings
                              .map((topping) => topping.name)
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        )}

                      <div className="order-product-bottom">
                        <span>
                          Quantité : {item.quantity || 1}
                        </span>

                        <strong>{formatPrice(item.subtotal)}</strong>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p>Aucun détail d'article disponible.</p>
              )}
            </section>

            <section className="order-detail-section">
              <h3>Statut actuel</h3>

              {(() => {
                const status = selectedOrder.status || "PENDING";
                const colors =
                  STATUS_COLORS[status] || STATUS_COLORS.PENDING;

                return (
                  <span
                    className="orders-status"
                    style={{
                      background: colors.background,
                      color: colors.color,
                    }}
                  >
                    {getStatusLabel(status, selectedOrder.orderType)}
                  </span>
                );
              })()}
            </section>

            <div className="order-details-footer">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageOrders;