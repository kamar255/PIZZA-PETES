import { useEffect, useState } from "react";

import {
  Pizza,
  ShoppingBag,
  Users,
  DollarSign,
  
  ArrowRight,  
 
} from "lucide-react";

import { Link } from "react-router-dom";

import pizzaService from "../../services/pizzaService";
import orderService from "../../services/orderService";
import userService from "../../services/userService";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";
import Loader from "../../components/common/Loader";


import "./Dashboard.css";
const STATUS_LABELS = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  PREPARING: "En préparation",
  READY: "Prête",
  OUT_FOR_DELIVERY: "En livraison",
  DELIVERED: "Livrée",
  COMPLETED: "Terminée",
  CANCELLED: "Annulée",
};

const STATUS_COLORS = {
  PENDING: { background: "#f8ecd4", color: "#a87524" },
  CONFIRMED: { background: "#e5edf8", color: "#416c9f" },
  PREPARING: { background: "#fbe8df", color: "#c45132" },
  READY: { background: "#eee8f7", color: "#7956a5" },
  OUT_FOR_DELIVERY: { background: "#e2eeee", color: "#347979" },
  DELIVERED: { background: "#e4eee3", color: "#527b4d" },
  COMPLETED: { background: "#e4eee3", color: "#527b4d" },
  CANCELLED: { background: "#f7e4e2", color: "#b84c45" },
};

function Dashboard() {
  const [stats, setStats] = useState({
    pizzas: 0,
    orders: 0,
    users: 0,
    revenue: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const [pizzas, orders, users] = await Promise.all([
          pizzaService.getAllPizzas(),
          orderService.getAllOrders(),
          userService.getAllUsers(),
        ]);

        const pizzaList = Array.isArray(pizzas) ? pizzas : [];
        const orderList = Array.isArray(orders) ? orders : [];
        const userList = Array.isArray(users) ? users : [];

        const revenue = orderList
          .filter((order) =>
            ["DELIVERED", "COMPLETED"].includes(
              String(order.status || "").toUpperCase()
            )
          )
          .reduce(
            (total, order) => total + Number(order.totalPrice || 0),
            0
          );

        const sortedOrders = [...orderList].sort(
          (a, b) =>
            new Date(b.orderDate || 0) -
            new Date(a.orderDate || 0)
        );

        if (isMounted) {
          setStats({
            pizzas: pizzaList.length,
            orders: orderList.length,
            users: userList.filter((user) =>
              String(user.role || "").toUpperCase().endsWith("CLIENT")
            ).length,
            revenue,
          });

          setRecentOrders(sortedOrders.slice(0, 5));
          setError("");
        }
      } catch (err) {
        console.error("Erreur de chargement du dashboard :", err);

        if (isMounted) {
          setError(
            "Impossible de charger les statistiques. Vérifie les API."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const cards = [
    {
      title: "Total des pizzas",
      value: stats.pizzas,
      icon: Pizza,
      description: "Pizzas enregistrées",
    },
    {
      title: "Total des commandes",
      value: stats.orders,
      icon: ShoppingBag,
      description: "Commandes reçues",
    },
    {
      title: "Total des clients",
      value: stats.users,
      icon: Users,
      description: "Comptes clients",
    },
    {
      title: "Chiffre d'affaires",
      value: `${stats.revenue.toFixed(2)} DT`,
      icon: DollarSign,
      description: "Commandes terminées",
    },
  ];

  const getCustomerName = (order) => {
    const firstName = order.user?.firstName || "";
    const lastName = order.user?.lastName || "";

    return (
      `${firstName} ${lastName}`.trim() ||
      order.user?.email ||
      "Client"
    );
  };

  const formatDate = (date) => {
    if (!date) return "Date inconnue";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date inconnue";
    }

    return parsedDate.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <Loader
        message="Chargement du tableau de bord..."
        fullScreen
      />
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminNavbar title="Tableau de bord" />

        <main className="admin-content">
          <div className="lux-dashboard">

            {/* Accueil */}
            <section className="lux-welcome">
              <img
                className="lux-welcome-image"
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=85"
                alt="Pizza fraîchement préparée"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />

              <div className="lux-welcome-overlay" />

              <div className="lux-welcome-content">
                <span className="lux-welcome-label">
                  Pizza Pete's Administration
                </span>

                <h1>
                  Bienvenue dans votre espace !
                </h1>

                <p>
                  Gérez vos pizzas, vos commandes et votre activité
                  depuis votre tableau de bord.
                </p>
              </div>
            </section>

            {/* Titre */}
            <div className="lux-dashboard-heading">
              <div>
                <h2>Vue d'ensemble</h2>
                <p>
                  Voici un aperçu de l'activité de votre restaurant.
                </p>
              </div>
            </div>

            {error && (
              <div className="lux-error" role="alert">
                {error}
              </div>
            )}

            {/* Statistiques */}
            <section className="lux-stats">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <article className="lux-stat" key={card.title}>
                    <div className="lux-stat-icon">
                      <Icon size={21} />
                    </div>

                    <div className="lux-stat-info">
                      <span>{card.title}</span>
                      <strong>{card.value}</strong>
                      <small>{card.description}</small>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Dernières commandes */}
            <section className="lux-orders">
              <div className="lux-orders-heading">
                <div>
                  <h2>Dernières commandes</h2>
                  <p>
                    Les cinq commandes les plus récentes.
                  </p>
                </div>

                <Link className="lux-view-all" to="/admin/orders">
                  Voir tout
                  <ArrowRight size={16} />
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <div className="lux-empty">
                  <ShoppingBag size={34} />
                  <p>Aucune commande disponible.</p>
                </div>
              ) : (
                <div className="lux-orders-table-wrap">
                  <table className="lux-orders-table">
                    <thead>
                      <tr>
                        <th>Commande</th>
                        <th>Client</th>
                        <th>Date</th>
                        <th>Montant</th>
                        <th>Statut</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentOrders.map((order) => {
                        const status = String(
                          order.status || ""
                        ).toUpperCase();

                        const colors =
                          STATUS_COLORS[status] ||
                          STATUS_COLORS.PENDING;

                        return (
                          <tr key={order.id}>
                            <td>
                              <span className="lux-order-id">
                                #{order.id}
                              </span>
                            </td>

                            <td>
                              <span className="lux-order-customer">
                                {getCustomerName(order)}
                              </span>
                            </td>

                            <td>{formatDate(order.orderDate)}</td>

                            <td>
                              {Number(
                                order.totalPrice || 0
                              ).toFixed(2)}{" "}
                              DT
                            </td>

                            <td>
                              <span
                                className="lux-order-status"
                                style={{
                                  background: colors.background,
                                  color: colors.color,
                                }}
                              >
                                {STATUS_LABELS[status] ||
                                  order.status ||
                                  "Inconnue"}
                              </span>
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
    </div>
  );
}

export default Dashboard;