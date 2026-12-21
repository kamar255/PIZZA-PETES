import { Link, useNavigate } from "react-router-dom";
import { Heart, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import favoriteOrderService from "../../services/favoriteOrderService";
import { addOrderItemsToCart } from "../../utils/cart";
import "../../styles/order-page.css";

function FavoriteOrders() {

    const navigate = useNavigate();

    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // PP10.6 : charger les commandes favorites depuis la base de données
    useEffect(() => {
        let active = true;

        favoriteOrderService.getFavorites()
            .then(data => {
                if (active) setFavorites(Array.isArray(data) ? data : []);
            })
            .catch(err => {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Impossible de charger vos favoris."
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    // PP10.5 : retirer une commande des favoris
    const remove = async (id) => {
        try {
            await favoriteOrderService.toggle(id);
            setFavorites(prev => prev.filter(order => order.id !== id));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Impossible de retirer ce favori."
            );
        }
    };

    // Recommander une commande favorite
    const reorder = async (order) => {
        try {
            await addOrderItemsToCart(order.items || []);
            navigate("/menu");
        } catch (err) {
            setError(err.message || "Impossible d'ajouter cette commande au panier.");
        }
    };

    return (
        <div className="app">

            <Navbar />

            <main className="orders-page">

                <header className="orders-heading">
                    <span className="orders-eyebrow">ESPACE CLIENT</span>

                    <h1>
                        Mes commandes <span>favorites.</span>
                    </h1>

                    <p>
                        Retrouvez rapidement les commandes que vous avez enregistrées.
                    </p>
                </header>

                {error && (
                    <div className="order-state order-error">{error}</div>
                )}

                {loading ? (

                    <div className="order-state">Chargement...</div>

                ) : favorites.length === 0 ? (

                    <div className="order-state">
                        <Heart size={42} />

                        <h2>Aucun favori enregistré</h2>

                        <p>
                            Ajoutez une commande à vos favoris depuis votre historique.
                        </p>

                        <Link className="order-button" to="/profile/orders">
                            Voir mon historique
                        </Link>
                    </div>

                ) : (

                    <div className="order-list">

                        {favorites.map(order => (

                            <article className="order-card" key={order.id}>

                                <div className="order-card-top">
                                    <strong>Commande #{order.id}</strong>

                                    <span>
                                        {order.orderDate
                                            ? new Date(order.orderDate).toLocaleDateString("fr-TN")
                                            : "Date inconnue"}
                                    </span>
                                </div>

                                <div className="order-card-info">
                                    <span>
                                        {order.items?.length ?? 0}
                                        {" "}article(s)
                                    </span>

                                    <strong>
                                        {Number(order.totalPrice ?? 0).toFixed(2)} DT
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
                                        onClick={() => reorder(order)}
                                    >
                                        <RefreshCw size={16} />
                                        Re-order
                                    </button>

                                    <button
                                        className="order-button order-button-light"
                                        onClick={() => remove(order.id)}
                                    >
                                        <Trash2 size={16} />
                                        Retirer
                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </main>

            <Footer />

        </div>
    );
}
export default FavoriteOrders;