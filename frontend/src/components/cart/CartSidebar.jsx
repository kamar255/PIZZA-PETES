import { useEffect } from "react";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Truck,
  Store,
  MapPin,
} from "lucide-react";

import "./CartSidebar.css";

// Même limite que le serveur
const MAX_QUANTITY = 20;

function CartSidebar({
  cart = [],
  isOpen,
  onClose,
  onIncrease,
  onDecrease,
  onRemove,
  onCheckout,
  checkoutLoading = false,
  checkoutError = "",
  orderType = "DELIVERY",
  deliveryAddress = "",
  onOrderTypeChange,
  onDeliveryAddressChange,
}) {
  // Fermer le panier avec la touche Échap.
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !checkoutLoading) {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose, checkoutLoading]);

  // Ne rien afficher tant que le panier n'est pas ouvert.
  if (!isOpen) {
    return null;
  }

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const cartCount = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  // Le client peut saisir son adresse directement dans le panier.
  const canEditOrderInfo =
    typeof onOrderTypeChange === "function" &&
    typeof onDeliveryAddressChange === "function";

  const handleCheckout = () => {
    if (
      cart.length === 0 ||
      checkoutLoading ||
      typeof onCheckout !== "function"
    ) {
      return;
    }

    onCheckout();
  };

  return (
    <>
      <div
        className="cart-overlay"
        onClick={() => {
          if (!checkoutLoading) onClose?.();
        }}
        aria-hidden="true"
      />

      <aside
        className="cart-sidebar open"
        role="dialog"
        aria-modal="true"
        aria-label="Mon panier"
      >
        <div className="cart-header">
          <div>
            <h2>Mon panier</h2>
            <p>{cartCount} pizza(s)</p>
          </div>

          <button
            type="button"
            className="cart-close"
            onClick={onClose}
            aria-label="Fermer le panier"
            disabled={checkoutLoading}
          >
            <X size={24} />
          </button>
        </div>

        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={45} />
              <h3>Votre panier est vide</h3>
              <p>Ajoutez une pizza pour commencer !</p>
            </div>
          ) : (
            cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <div className="cart-item-image">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} />
                  ) : (
                    <ShoppingBag size={25} />
                  )}
                </div>

                <div className="cart-item-info">
                  <h3>{item.name}</h3>

                  {item.sizeName && (
                    <p>Taille : {item.sizeName}</p>
                  )}

                  {item.doughName && (
                    <p>Pâte : {item.doughName}</p>
                  )}

                  {item.toppingNames?.length > 0 && (
                    <p>
                      Garnitures : {item.toppingNames.join(", ")}
                    </p>
                  )}

                  <p className="cart-item-price">
                    {(
                      Number(item.price || 0) *
                      Number(item.quantity || 0)
                    ).toFixed(2)}{" "}
                    DT
                  </p>

                  <div className="cart-quantity">
                    <button
                      type="button"
                      onClick={() => onDecrease?.(item.id)}
                      aria-label={`Diminuer la quantité de ${item.name}`}
                      disabled={checkoutLoading}
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() => onIncrease?.(item.id)}
                      aria-label={`Augmenter la quantité de ${item.name}`}
                      disabled={checkoutLoading || item.quantity >= MAX_QUANTITY}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="cart-remove"
                  onClick={() => onRemove?.(item.id)}
                  aria-label={`Supprimer ${item.name}`}
                  disabled={checkoutLoading}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="cart-footer">
          <div className="cart-total">
            <span>Total</span>
            <strong>{total.toFixed(2)} DT</strong>
          </div>

          {cart.length > 0 && canEditOrderInfo && (
            <div className="cart-order-info">
              <div
                className="cart-order-type"
                role="group"
                aria-label="Mode de commande"
              >
                <button
                  type="button"
                  className={orderType === "DELIVERY" ? "active" : ""}
                  onClick={() => onOrderTypeChange("DELIVERY")}
                  disabled={checkoutLoading}
                >
                  <Truck size={16} />
                  Livraison
                </button>

                <button
                  type="button"
                  className={orderType === "PICKUP" ? "active" : ""}
                  onClick={() => onOrderTypeChange("PICKUP")}
                  disabled={checkoutLoading}
                >
                  <Store size={16} />
                  À emporter
                </button>
              </div>

              {orderType === "DELIVERY" && (
                <div className="cart-address">
                  <label htmlFor="cart-delivery-address">
                    <MapPin size={14} />
                    Adresse de livraison
                  </label>

                  <input
                    id="cart-delivery-address"
                    type="text"
                    value={deliveryAddress}
                    onChange={(event) =>
                      onDeliveryAddressChange(event.target.value)
                    }
                    placeholder="Rue, numéro, ville"
                    autoComplete="street-address"
                    disabled={checkoutLoading}
                  />
                </div>
              )}
            </div>
          )}

          {cart.length > 0 && !canEditOrderInfo && (
            <div className="cart-fulfillment-summary">
              <div className="cart-fulfillment-summary-title">
                {orderType === "DELIVERY" ? (
                  <Truck size={17} />
                ) : (
                  <Store size={17} />
                )}

                <strong>
                  {orderType === "DELIVERY"
                    ? "Livraison à domicile"
                    : "À emporter"}
                </strong>
              </div>

              {orderType === "DELIVERY" && (
                <p>
                  <MapPin size={14} />
                  {deliveryAddress.trim() ||
                    "Adresse non renseignée"}
                </p>
              )}
            </div>
          )}

          {checkoutError && (
            <p className="auth-error" role="alert">
              {checkoutError}
            </p>
          )}

          <button
            type="button"
            className="cart-checkout"
            onClick={handleCheckout}
            disabled={
              cart.length === 0 ||
              checkoutLoading ||
              typeof onCheckout !== "function"
            }
          >
            {checkoutLoading
              ? "Commande en cours..."
              : "Confirmer ma commande"}
          </button>
        </div>
      </aside>
    </>
  );
}

export default CartSidebar;