import { Printer, X, CheckCircle } from "lucide-react";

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
      <style>{`
        .receipt-overlay {
          position: fixed; inset: 0; z-index: 1000;
          display: flex; align-items: center; justify-content: center;
          padding: 16px; background: rgba(0,0,0,.5);
        }
        .receipt-card {
          width: 100%; max-width: 460px; max-height: 90vh; overflow: auto;
          padding: 26px; border-radius: 14px; background: #fff;
          color: #302923; font-size: 14px;
        }
        .receipt-head { text-align: center; margin-bottom: 16px; }
        .receipt-head h2 { margin: 8px 0 2px; font-size: 20px; }
        .receipt-head p { margin: 0; color: #918579; font-size: 12px; }
        .receipt-meta { margin: 0 0 12px; padding: 12px 0;
          border-top: 1px dashed #d8cdbd; border-bottom: 1px dashed #d8cdbd; }
        .receipt-meta div { display: flex; justify-content: space-between;
          gap: 12px; padding: 2px 0; }
        .receipt-item { padding: 8px 0; border-bottom: 1px solid #f0e9de; }
        .receipt-item-row { display: flex; justify-content: space-between;
          gap: 12px; font-weight: 600; }
        .receipt-item small { display: block; color: #918579; }
        .receipt-total { display: flex; justify-content: space-between;
          margin-top: 14px; font-size: 17px; font-weight: 700; }
        .receipt-actions { display: flex; gap: 10px; margin-top: 18px; }
        .receipt-actions button { flex: 1; display: flex; gap: 6px;
          align-items: center; justify-content: center; padding: 10px;
          border: 1px solid #e7dccb; border-radius: 8px;
          background: transparent; cursor: pointer; }
        @media print {
          body * { visibility: hidden; }
          .receipt-card, .receipt-card * { visibility: visible; }
          .receipt-card { position: absolute; left: 0; top: 0;
            max-width: none; max-height: none; }
          .receipt-actions { display: none; }
        }
      `}</style>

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
