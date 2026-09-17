
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, Truck } from "lucide-react";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";

import orderService from "../../services/orderService";

import "../../styles/order-pages.css";


// Les différentes étapes du suivi d'une commande
const steps = [
    { key: "PENDING", label: "En attente" },
    { key: "CONFIRMED", label: "Confirmée" },
    { key: "PREPARING", label: "En préparation" },
    { key: "READY", label: "Prête" },
    { key: "OUT_FOR_DELIVERY", label: "En livraison" },
    { key: "DELIVERED", label: "Livrée" }
];


// Traduire le statut de la commande
const label = (status) => {
    return steps.find(step => step.key === status)?.label ||
        (status === "CANCELLED" ? "Annulée" : status || "Inconnu");
};


function OrderTracking() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    // Récupérer les commandes et leurs statuts
    const load = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const data = await orderService.getMyOrders();

            setOrders(data);

        } catch (e) {

            setError(
                e.response?.data?.message ||
                e.message ||
                "Impossible de récupérer les statuts."
            );

        } finally {

            setLoading(false);

        }

    }, []);


    // Charger les commandes au démarrage
    useEffect(() => {
        load();
    }, [load]);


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
                        Suivi des <span>commandes.</span>
                    </h1>

                    <p>
                        Consultez l'avancement de vos commandes.
                    </p>

                </header>


                {/* Barre d'actualisation */}
                <div className="orders-toolbar">

                    <span>
                        {orders.length} commande(s)
                    </span>

                    <button
                        className="order-button order-button-light"
                        onClick={load}
                    >
                        <RefreshCw size={16} />
                        Actualiser les statuts
                    </button>

                </div>


                {/* Affichage du chargement */}
                {loading ? (

                    <div className="order-state">
                        Chargement des statuts…
                    </div>

                ) : error ? (

                    /* Affichage des erreurs */
                    <div className="order-state order-error">

                        {error}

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

                        <Truck size={42} />

                        <h2>
                            Aucune commande à suivre
                        </h2>

                    </div>

                ) : (

                    /* Liste des commandes et suivi de leur progression */
                    <div className="order-list">

                        {orders.map(order => {

                            const current = steps.findIndex(
                                step => step.key === order.status
                            );

                            return (

                                <article
                                    className="order-card"
                                    key={order.id}
                                >

                                    {/* Numéro et statut de la commande */}
                                    <div className="order-card-top">

                                        <strong>
                                            Commande #{order.id}
                                        </strong>

                                        <span className="order-status">
                                            {label(order.status)}
                                        </span>

                                    </div>


                                    {/* Étapes de progression */}
                                    <div className="tracking-steps">

                                        {steps.map((step, index) => (

                                            <div
                                                className={`tracking-step ${
                                                    current >= index && current >= 0
                                                        ? "done"
                                                        : ""
                                                }`}
                                                key={step.key}
                                            >

                                                <span className="tracking-dot" />

                                                <small>
                                                    {step.label}
                                                </small>

                                            </div>

                                        ))}

                                    </div>


                                    {/* Message si la commande est annulée */}
                                    {order.status === "CANCELLED" && (

                                        <p className="order-error">
                                            Cette commande a été annulée.
                                        </p>

                                    )}


                                    {/* Accéder aux détails de la commande */}
                                    <div className="order-card-actions">

                                        <Link
                                            className="order-button"
                                            to={`/profile/orders/${order.id}`}
                                        >
                                            Consulter la commande
                                        </Link>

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
export default OrderTracking;
