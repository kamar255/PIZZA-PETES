
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, RefreshCw, ReceiptText } from "lucide-react";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";

import orderService from "../../services/orderService";
import favoriteOrderService from "../../services/favoriteOrderService";

import "../../styles/order-pages.css";

// Formater le prix
const money = (value) => {
    return `${Number(value ?? 0).toFixed(2)} DT`;
};

// Formater la date
const dateText = (value) => {
    return value
        ? new Date(value).toLocaleString("fr-TN")
        : "Date inconnue";
};

// Traduire le statut de la commande
const statusText = (status) => {
    return ({
        PENDING: "En attente",
        CONFIRMED: "Confirmée",
        PREPARING: "En préparation",
        READY: "Prête",
        OUT_FOR_DELIVERY: "En livraison",
        DELIVERED: "Livrée",
        CANCELLED: "Annulée"
    }[status] || status || "Inconnu");
};


function OrderHistory() {

    const [orders, setOrders] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    // Charger l'historique des commandes
    const load = async () => {

        setLoading(true);
        setError("");

        try {

            const data = await orderService.getMyOrders();

            setOrders(data);

            setFavorites(favoriteOrderService.getFavorites());

        } catch (e) {

            setError(
                e.response?.data?.message ||
                e.message ||
                "Impossible de charger votre historique."
            );

        } finally {

            setLoading(false);

        }
    };


    // Charger les commandes au démarrage du composant
    useEffect(() => {
        load();
    }, []);


    // Ajouter ou retirer une commande des favoris
    const toggleFavorite = (order) => {

        try {

            const updated = favoriteOrderService.isFavorite(order.id)
                ? favoriteOrderService.remove(order.id)
                : favoriteOrderService.add(order);

            setFavorites(updated);

        } catch (e) {

            setError(e.message);

        }
    };


    return (
        <div className="app">

            <Navbar />

            <main className="orders-page">

                {/* En-tête de la page */}
                <header className="orders-heading">

                    <span className="orders-eyebrow">
                        ESPACE CLIENT
                    </span>

                    <h1>
                        Mon <span>historique.</span>
                    </h1>

                    <p>
                        Retrouvez vos commandes précédentes et consultez leurs détails.
                    </p>

                </header>


                {/* Barre des commandes et bouton actualiser */}
                <div className="orders-toolbar">

                    <strong>
                        {orders.length} commande(s)
                    </strong>

                    <button
                        className="order-button order-button-light"
                        onClick={load}
                    >
                        <RefreshCw size={16} />
                        Actualiser
                    </button>

                </div>


                {/* Affichage du chargement */}
                {loading ? (

                    <div className="order-state">
                        Chargement de vos commandes…
                    </div>

                ) : error ? (

                    /* Affichage des erreurs */
                    <div className="order-state order-error">

                        {error}

                        <p>
                            Vérifiez que l'API client est disponible et que vous êtes connecté.
                        </p>

                        <button
                            className="order-button"
                            onClick={load}
                        >
                            Réessayer
                        </button>

                    </div>

                ) : orders.length === 0 ? (

                    /* Aucune commande */
                    <div className="order-state">

                        <ReceiptText size={42} />

                        <h2>
                            Aucune commande pour le moment
                        </h2>

                        <p>
                            Vos commandes apparaîtront ici après validation.
                        </p>

                        <Link
                            className="order-button"
                            to="/menu"
                        >
                            Découvrir le menu
                        </Link>

                    </div>

                ) : (

                    /* Liste des commandes */
                    <div className="order-list">

                        {orders.map(order => {

                            const fav = favorites.some(
                                item => String(item.id) === String(order.id)
                            );

                            return (

                                <article
                                    className="order-card"
                                    key={order.id}
                                >

                                    {/* Informations principales */}
                                    <div className="order-card-top">

                                        <div>

                                            <span className="order-number">
                                                Commande #{order.id}
                                            </span>

                                            <p>
                                                {dateText(order.orderDate)}
                                            </p>

                                        </div>

                                        <span
                                            className={`order-status status-${String(order.status || '').toLowerCase()}`}
                                        >
                                            {statusText(order.status)}
                                        </span>

                                    </div>


                                    {/* Prix et nombre d'articles */}
                                    <div className="order-card-info">

                                        <span>
                                            {order.items?.length ?? order.orderItems?.length ?? 0}
                                            {" "}article(s)
                                        </span>

                                        <strong>
                                            {money(order.totalPrice)}
                                        </strong>

                                    </div>


                                    {/* Actions sur la commande */}
                                    <div className="order-card-actions">

                                        <Link
                                            className="order-button"
                                            to={`/profile/orders/${order.id}`}
                                        >
                                            Voir les détails
                                        </Link>

                                        <button
                                            className={`order-button ${fav ? 'order-button-favorite active' : 'order-button-light'}`}
                                            onClick={() => toggleFavorite(order)}
                                        >

                                            <Heart
                                                size={16}
                                                fill={fav ? "currentColor" : "none"}
                                            />

                                            {fav
                                                ? "Retirer des favoris"
                                                : "Ajouter aux favoris"
                                            }

                                        </button>

                                    </div>

                                </article>

                            );

                        })}

                    </div>

                )}

            </main>

            <Footer />

        </div>
    );
}
export default OrderHistory;
