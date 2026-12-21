import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import orderService from "../../services/orderService";
import "../../styles/order-page.css";

// Traduire les statuts
const STATUS_LABELS = {
    PENDING: "En attente",
    CONFIRMED: "Confirmée",
    PREPARING: "En préparation",
    READY: "Prête",
    OUT_FOR_DELIVERY: "En livraison",
    DELIVERED: "Livrée",
    CANCELLED: "Annulée"
};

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

                        <p>
                            Date :{" "}
                            {order.orderDate
                                ? new Date(order.orderDate).toLocaleString("fr-TN")
                                : "Inconnue"}
                        </p>
                        <p>Statut : {STATUS_LABELS[order.status] || order.status}</p>
                        <p>
                            Mode :{" "}
                            {order.orderType === "DELIVERY" ? "Livraison" : "À emporter"}
                        </p>
                        {order.deliveryAddress && (
                            <p>Adresse : {order.deliveryAddress}</p>
                        )}

                        <h2>Articles</h2>
                        {(order.items || []).map((item, index) => (
                            <div key={index} className="order-item-line">
                                <strong>
                                    {item.quantity} × {item.pizzaName}
                                </strong>
                                <p>
                                    Taille : {item.sizeName} | Pâte : {item.doughName}
                                </p>
                                {item.toppings?.length > 0 && (
                                    <p>
                                        Garnitures :{" "}
                                        {item.toppings.map(t => t.name).join(", ")}
                                    </p>
                                )}
                                <p>
                                    Prix unitaire : {Number(item.unitPrice ?? 0).toFixed(2)} DT
                                    {" — "}
                                    Sous-total :{" "}
                                    {Number(
                                        item.subtotal ??
                                        Number(item.unitPrice ?? 0) * Number(item.quantity ?? 1)
                                    ).toFixed(2)} DT
                                </p>
                            </div>
                        ))}

                        <h3>Total : {Number(order.totalPrice ?? 0).toFixed(2)} DT</h3>
                    </section>
                ) : null}
            </main>

            <Footer />
        </div>
    );
}
export default OrderDetails;