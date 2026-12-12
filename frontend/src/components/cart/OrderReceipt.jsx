import { Printer, X, CheckCircle } from "lucide-react";


import "./OrderReceipt.css";
const formatPrice = (value) =>
  `${Number(value || 0).toFixed(2)} DT`;

const formatDate = (date) => {
  const parsed = date ? new Date(date) : new Date();

  return Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toLocaleString("fr-FR", {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

// Récapitulatif final de la commande affiché après validation (PP9.12)
function OrderReceipt({ order, onClose }) {
  if (!order) return null;

  const isDelivery =
    String(order.orderType || "").toUpperCase() === "DELIVERY";

  return (
    <div className="receipt-overlay" onClick={onClose}>
      <div
        className="receipt-card"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="receipt-head">
          <CheckCircle size={34} color="#527b4d" />
          <h2>Récapitulatif final de la commande</h2>
          <p>Merci pour votre commande !</p>
        </div>

        <div className="receipt-meta">
          <div>
            <span>Commande</span>
            <strong>#{order.id}</strong>
          </div>
          <div>
            <span>Date</span>
            <strong>{formatDate(order.orderDate)}</strong>
          </div>
          <div>
            <span>Mode</span>
            <strong>{isDelivery ? "Livraison" : "À emporter"}</strong>
          </div>
          {isDelivery && (
            <div>
              <span>Adresse</span>
              <strong>{order.deliveryAddress}</strong>
            </div>
          )}
        </div>

        {(order.items || []).map((item, index) => (
          <div key={index} className="receipt-item">
            <div className="receipt-item-row">
              <span>
                {item.quantity} × {item.pizzaName}
              </span>
              <span>{formatPrice(item.subtotal)}</span>
            </div>
            <small>
              {[item.sizeName, item.doughName].filter(Boolean).join(" · ")}
              {item.toppings?.length > 0 &&
                ` · + ${item.toppings.map((t) => t.name).join(", ")}`}
            </small>
          </div>
        ))}

        <div className="receipt-total">
          <span>Total</span>
          <span>{formatPrice(order.totalPrice)}</span>
        </div>

        <div className="receipt-actions">
          <button type="button" onClick={() => window.print()}>
            <Printer size={16} /> Imprimer
          </button>
          <button type="button" onClick={onClose}>
            <X size={16} /> Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderReceipt;
