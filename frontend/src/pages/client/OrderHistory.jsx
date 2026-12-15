
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";

import orderService from "../../services/orderService";

import "./OrderHistory.css";

const CART_STORAGE_KEY = "pizza-petes-cart";

function OrderHistory() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await orderService.getMyOrders();

        if (isMounted) {
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.log("ERREUR ORDER HISTORY :", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
            "Impossible de récupérer votre historique."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  // Déterminer la pizza la plus commandée
  const recommendedPizza = useMemo(() => {
    const pizzaCounts = new Map();

    orders
      .filter((order) => order.status !== "CANCELLED")
      .forEach((order) => {
        (order.items || []).forEach((item) => {
          const pizzaId = item.pizzaId;

          if (!pizzaId) return;

          const current = pizzaCounts.get(pizzaId);

          if (current) {
            current.quantity += Number(item.quantity || 0);
          } else {
            pizzaCounts.set(pizzaId, {
              ...item,
              quantity: Number(item.quantity || 0),
            });
          }
        });
      });

    return [...pizzaCounts.values()].sort(
      (a, b) => b.quantity - a.quantity
    )[0] || null;
  }, [orders]);

  // Ajouter la pizza recommandée au panier
  const handleReorder = () => {
    if (
      !recommendedPizza?.pizzaId ||
      !recommendedPizza?.sizeId ||
      !recommendedPizza?.doughId
    ) {
      alert(
        "Impossible de recommander cette pizza : certaines informations sont manquantes."
      );
      return;
    }

    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      const currentCart = savedCart ? JSON.parse(savedCart) : [];

      if (!Array.isArray(currentCart)) {
        throw new Error("Format du panier invalide.");
      }

      const toppings = Array.isArray(recommendedPizza.toppings)
        ? recommendedPizza.toppings
        : [];

      const cartItem = {
        id: `custom-${Date.now()}-${Math.random()}`,
        pizzaId: recommendedPizza.pizzaId,
        name: recommendedPizza.pizzaName,
        imageUrl: recommendedPizza.imageUrl,
        price: Number(
          recommendedPizza.unitPrice || 0
        ),
        quantity: 1,
        sizeId: recommendedPizza.sizeId,
        sizeName: recommendedPizza.sizeName,
        doughId: recommendedPizza.doughId,
        doughName: recommendedPizza.doughName,
        toppingIds: toppings.map((topping) => topping.id),
        toppingNames: toppings.map((topping) => topping.name),
      };

      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify([...currentCart, cartItem])
      );

      alert("Pizza ajoutée au panier avec succès !");
      navigate("/menu");
    } catch (err) {
      console.error("ERREUR RE-ORDER :", err);
      alert("Impossible d'ajouter cette pizza au panier.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date non disponible";

    return new Date(date).toLocaleString("fr-TN");
  };

  const getStatusLabel = (status) => {
    const labels = {
      PENDING: "En attente",
      CONFIRMED: "Confirmée",
      PREPARING: "En préparation",
      READY: "Prête",
      DELIVERED: "Livrée",
      CANCELLED: "Annulée",
    };

    return labels[status] || status || "Non disponible";
  };

  return (
    <div className="app">
      <Navbar cartCount={0} onOpenCart={() => {}} />

      <main className="order-history-page">

        <section className="order-history-heading">
          <span className="section-label">
            <span></span>
            ESPACE CLIENT
          </span>

          <h1>
            Mon <span>historique.</span>
          </h1>

          <p>
            Retrouvez toutes vos anciennes commandes
            chez Pizza Pete's.
          </p>
        </section>

        <section className="order-history-content">

          {loading && (
            <p className="order-history-message">
              Chargement de votre historique...
            </p>
          )}

          {!loading && error && (
            <p className="order-history-error">
              {error}
            </p>
          )}

          {!loading && !error && recommendedPizza && (
            <div className="recommended-pizza">

              <h2>🍕 Notre recommandation pour vous</h2>

              <p>
                Votre pizza la plus commandée !
              </p>

              {recommendedPizza.imageUrl && (
                <img
                  src={recommendedPizza.imageUrl}
                  alt={recommendedPizza.pizzaName || "Pizza"}
                  width="150"
                />
              )}

              <h3>{recommendedPizza.pizzaName}</h3>

              <p>
                Taille : {recommendedPizza.sizeName || "Non précisée"}
              </p>

              <p>
                Pâte : {recommendedPizza.doughName || "Non précisée"}
              </p>

              <p>
                Vous avez commandé cette pizza{" "}
                {recommendedPizza.quantity} fois.
              </p>

              <button
                type="button"
                className="primary-button"
                onClick={handleReorder}
              >
                Re-order
              </button>

            </div>
          )}

          {!loading && !error && orders.length === 0 && (
            <div className="order-history-empty">
              <h2>Aucune commande pour le moment</h2>

              <p>
                Vos anciennes commandes apparaîtront ici.
              </p>
            </div>
          )}

          {!loading && !error && orders.map((order) => (
            <article
              className="order-history-card"
              key={order.id}
            >
              <div className="order-history-card-header">

                <div>
                  <h2>
                    Commande #{order.id}
                  </h2>

                  <p>
                    {formatDate(order.orderDate)}
                  </p>
                </div>

                <span className={`order-status status-${String(order.status || "").toLowerCase()}`}>
                  {getStatusLabel(order.status)}
                </span>

              </div>

              <div className="order-history-items">

                {(order.items || []).map((item, index) => (
                  <div
                    className="order-history-item"
                    key={`${order.id}-${index}`}
                  >
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.pizzaName || "Pizza"}
                      />
                    )}

                    <div className="order-history-item-info">

                      <h3>{item.pizzaName}</h3>

                      <p>
                        Taille : {item.sizeName || "Non précisée"}
                      </p>

                      <p>
                        Pâte : {item.doughName || "Non précisée"}
                      </p>

                      <p>
                        Quantité : {item.quantity}
                      </p>

                    </div>

                    <strong>
                      {item.subtotal ?? item.unitPrice ?? 0} DT
                    </strong>
                  </div>
                ))}

              </div>

              <div className="order-history-card-footer">

                <span>
                  {order.orderType === "DELIVERY"
                    ? "Livraison"
                    : "À emporter"}
                </span>

                <strong>
                  Total : {order.totalPrice ?? 0} DT
                </strong>

              </div>

            </article>
          ))}

        </section>

      </main>

      <Footer />
    </div>
  );
}

export default OrderHistory;
