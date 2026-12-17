
import { Link } from "react-router-dom";
import { Heart, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import favoriteOrderService from "../../services/favoriteOrderService";
import "../../styles/order-pages.css";

function FavoriteOrders() {

    const [favorites, setFavorites] = useState([]);

    // Actualiser la liste des commandes favorites
    const refresh = () => {
        setFavorites(favoriteOrderService.getFavorites());
    };

    useEffect(() => {
        refresh();
    }, []);

    // Supprimer une commande des favoris
    const remove = (id) => {
        setFavorites(favoriteOrderService.remove(id));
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

                {favorites.length === 0 ? (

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
                                        {order.items?.length ?? order.orderItems?.length ?? 0}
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
