import { useEffect } from "react";
import { createPortal } from "react-dom";
import "./FavoritePickerModal.css";

const money = (value) => `${Number(value ?? 0).toFixed(2)} DT`;

const dateText = (value) =>
  value ? new Date(value).toLocaleDateString("fr-TN") : "Date inconnue";

// Fenêtre (pop-up) de choix d'une commande favorite à recommander
function FavoritePickerModal({ orders, onClose, onSelect }) {
  // Fermer avec la touche Échap + bloquer le défilement de la page
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return createPortal(
    <div className="fav-modal-overlay" onClick={onClose}>
      <div
        className="fav-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Choisir une commande favorite"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="fav-modal-header">
          <div>
            <span className="fav-modal-label">RE-ORDER MY FAVE</span>
            <h2>Choisissez votre favorite</h2>
            <p>{orders.length} commandes favorites enregistrées</p>
          </div>

          <button
            type="button"
            className="fav-modal-close"
            onClick={onClose}
            aria-label="Fermer"
          >
            ✕
          </button>
        </header>

        <div className="fav-modal-body">
          {orders.map((order) => (
            <article className="fav-order" key={order.id}>
              <div className="fav-order-top">
                <div>
                  <strong>Commande #{order.id}</strong>
                  <span>{dateText(order.orderDate)}</span>
                </div>

                <strong className="fav-order-total">
                  {money(order.totalPrice)}
                </strong>
              </div>

              <div className="fav-order-items">
                {(order.items || []).map((item, index) => (
                  <div className="fav-item" key={index}>
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.pizzaName} />
                    ) : (
                      <div className="fav-item-placeholder">🍕</div>
                    )}

                    <div className="fav-item-info">
                      <h4>
                        {item.quantity} × {item.pizzaName}
                      </h4>
                      <p>
                        Taille : {item.sizeName} · Pâte : {item.doughName}
                      </p>
                      {item.toppings?.length > 0 && (
                        <p>
                          Garnitures :{" "}
                          {item.toppings.map((t) => t.name).join(", ")}
                        </p>
                      )}
                      <p className="fav-item-price">
                        {money(item.unitPrice)} / pièce
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="fav-order-btn"
                onClick={() => onSelect(order)}
              >
                Commander cette favorite
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default FavoritePickerModal;