import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, RefreshCw, ReceiptText } from "lucide-react";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";

import orderService from "../../services/orderService";
import favoriteOrderService from "../../services/favoriteOrderService";
import { addOrderItemsToCart } from "../../utils/cart";

import "../../styles/order-page.css";
import "./OrderHistory.css";


// Formater le prix
const money = (value) => `${Number(value ?? 0).toFixed(2)} DT`;

// Formater la date
const dateText = (value) =>
    value ? new Date(value).toLocaleString("fr-TN") : "Date inconnue";

// Traduire les statuts
const statusText = (status) => ({
    PENDING: "En attente",
    CONFIRMED: "Confirmée",
    PREPARING: "En préparation",
    READY: "Prête",
    OUT_FOR_DELIVERY: "En livraison",
    DELIVERED: "Livrée",
    CANCELLED: "Annulée"
}[status] || status || "Inconnu");

function OrderHistory() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    // Pizza favorite : même calcul que la page Profil (serveur)
    const [recommendedPizza, setRecommendedPizza] = useState(null);

    // Charger les commandes
    const load = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await orderService.getMyOrders();

            setOrders(Array.isArray(data) ? data : []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Impossible de charger votre historique."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;

        const fetchOrders = async () => {
            try {
                setLoading(true);
                const data = await orderService.getMyOrders();

                if (active) {
                    setOrders(Array.isArray(data) ? data : []);
                    setError("");
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Impossible de récupérer votre historique."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchOrders();

        return () => {
            active = false;
        };
    }, []);

    // Ajouter ou retirer une commande des favoris
    const toggleFavorite = async (order) => {
        try {
            const updated = await favoriteOrderService.toggle(order.id);

            setOrders(prev =>
                prev.map(o =>
                    o.id === order.id
                        ? { ...o, favorite: updated.favorite }
                        : o
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Impossible de modifier les favoris."
            );
        }
    };

    // PP8.5 : recommander tous les articles d'une commande de l'historique
    const handleReorderOrder = async (order) => {
        try {
            const items = order.items || order.orderItems || [];

            if (items.length === 0) {
                alert("Cette commande ne contient aucun article.");
                return;
            }

            await addOrderItemsToCart(items);
            navigate("/menu");
        } catch (err) {
            console.error("ERREUR RE-ORDER :", err);
            alert(err.message || "Impossible de recommander cette commande.");
        }
    };

    // Charger la pizza la plus commandée (404 si aucune commande)
    useEffect(() => {
        let active = true;

        orderService.getFavoritePizza()
            .then(data => {
                if (active) setRecommendedPizza(data);
            })
            .catch(() => {
                if (active) setRecommendedPizza(null);
            });

        return () => {
            active = false;
        };
    }, [orders]);

    // Commander à nouveau la pizza recommandée
    const handleReorder = async () => {
        try {
            await addOrderItemsToCart([recommendedPizza], true);
            alert("Pizza ajoutée au panier avec succès !");
            navigate("/menu");
        } catch (err) {
            console.error("ERREUR RE-ORDER :", err);
            alert(err.message || "Impossible d'ajouter cette pizza au panier.");
        }
    };

    return (
        <div className="app">
            <Navbar />

            <main className="orders-page">

                <header className="orders-heading">
                    <span className="orders-eyebrow">
                        ESPACE CLIENT
                    </span>

                    <h1>
                        Mon <span>historique.</span>
                    </h1>

                    <p>
                        Retrouvez vos commandes précédentes
                        et consultez leurs détails.
                    </p>
                </header>

                <div className="orders-toolbar">
                    <strong>
                        {orders.length} commande(s)
                    </strong>

                    <button
                        className="order-button order-button-light"
                        onClick={load}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Actualiser
                    </button>
                </div>

                {loading ? (
                    <div className="order-state">
                        Chargement de vos commandes...
                    </div>
                ) : error ? (
                    <div className="order-state order-error">
                        {error}

                        <p>
                            Vérifiez que vous êtes connecté et que l'API est disponible.
                        </p>

                        <button className="order-button" onClick={load}>
                            Réessayer
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Recommandation de Raoua */}
                        {recommendedPizza && (
                            <div className="recommended-pizza">
                                <h2>🍕 Notre recommandation pour vous</h2>

                                <p>Votre pizza la plus commandée !</p>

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
                                    Commandée {recommendedPizza.quantity} fois.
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

                        {orders.length === 0 ? (
                            <div className="order-state">
                                <ReceiptText size={42} />

                                <h2>Aucune commande pour le moment</h2>

                                <p>
                                    Vos commandes apparaîtront ici après validation.
                                </p>

                                <Link className="order-button" to="/menu">
                                    Découvrir le menu
                                </Link>
                            </div>
                        ) : (
                            <div className="order-list">
                                {orders.map(order => {
                                    const fav = Boolean(order.favorite);

                                    return (
                                        <article
                                            className="order-card"
                                            key={order.id}
                                        >
                                            <div className="order-card-top">
                                                <div>
                                                    <span className="order-number">
                                                        Commande #{order.id}
                                                    </span>

                                                    <p>{dateText(order.orderDate)}</p>
                                                </div>

                                                <span
                                                    className={`history-order-status status-${String(order.status || "").toLowerCase()}`}
                                                >
                                                    {statusText(order.status)}
                                                </span>
                                            </div>

                                            <div className="order-card-info">
                                                <span>
                                                    {(order.items || order.orderItems || []).length}
                                                    {" "}article(s)
                                                </span>

                                                <strong>
                                                    {money(order.totalPrice)}
                                                </strong>
                                            </div>

                                            <div className="order-card-actions">
                                                <Link
                                                    className="order-button"
                                                    to={`/profile/orders/${order.id}`}
                                                >
                                                    Voir les détails
                                                </Link>

                                                <button
                                                    className="order-button"
                                                    onClick={() => handleReorderOrder(order)}
                                                >
                                                    <RefreshCw size={16} />
                                                    Re-order
                                                </button>

                                                <button
                                                    className={`order-button ${fav
                                                        ? "order-button-favorite active"
                                                        : "order-button-light"}`}
                                                    onClick={() => toggleFavorite(order)}
                                                >
                                                    <Heart
                                                        size={16}
                                                        fill={fav ? "currentColor" : "none"}
                                                    />

                                                    {fav
                                                        ? "Retirer des favoris"
                                                        : "Ajouter aux favoris"}
                                                </button>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}
            </main>

            <Footer />
        </div>
    );
}

export default OrderHistory;