import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import orderService from "../../services/orderService";
import "../../styles/order-pages.css";

function OrderDetails() {
    const { id } = useParams();

    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        orderService.getOrderById(id)
            .then(data => {
                if (active) setOrder(data);
            })
            .catch(e => {
                if (active) {
                    setError(
                        e.response?.data?.message ||
                        e.message ||
                        "Impossible de charger la commande."
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [id]);

    return (
        <div className="app">
            <Navbar />

            <main className="orders-page">
                <Link to="/profile/orders" className="order-back">
                    Retour à l'historique
                </Link>

                {loading ? (
                    <p>Chargement...</p>
                ) : error ? (
                    <p>{error}</p>
                ) : order ? (
                    <section className="order-detail-card">
                        <h1>Commande #{order.id}</h1>
                        <p>Statut : {order.status}</p>
                        <p>Total : {order.totalPrice} DT</p>
                    </section>
                ) : null}
            </main>

            <Footer />
        </div>
    );
}
export default OrderDetails;