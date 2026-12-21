import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import orderService from "../../services/orderService";
import { addOrderItemsToCart, CART_STORAGE_KEY } from "../../utils/cart";
import FavoritePickerModal from "./FavoritePickerModal";
import "./QuickOptions.css";

function QuickOptions() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [favoriteMessage, setFavoriteMessage] = useState("");
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [favoriteOrders, setFavoriteOrders] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Ajouter une commande favorite au panier puis ouvrir le menu
  const reorderFavoriteOrder = async (order) => {
    try {
      await addOrderItemsToCart(order.items || []);
      navigate("/menu");
    } catch (err) {
      setPickerOpen(false);
      setFavoriteMessage(
        err.message || "Impossible d'ajouter cette commande au panier."
      );
    }
  };

  // PP8.1 : « Re-order my fave » depuis les Quick Options
  const handleReorderFave = async () => {
    setFavoriteMessage("");
    setPickerOpen(false);

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setFavoriteLoading(true);

      const favorites = await orderService.getFavoriteOrders();
      const list = Array.isArray(favorites) ? favorites : [];

      // 1 seule commande favorite : on la recommande directement
      if (list.length === 1) {
        await reorderFavoriteOrder(list[0]);
        return;
      }

      // Plusieurs commandes favorites : le client choisit
      if (list.length > 1) {
        setFavoriteOrders(list);
        setPickerOpen(true);
        return;
      }

      // Aucune commande favorite : pizza la plus commandée
      const favorite = await orderService.getFavoritePizza();
      await addOrderItemsToCart([favorite], true);
      navigate("/menu");
    } catch (err) {
      setFavoriteMessage(
        err.response?.status === 404
          ? "Aucune favorite : ajoutez une commande à vos favoris depuis l'historique."
          : err.response
            ? "Impossible de récupérer vos favoris."
            : err.message
      );
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleCustomize = () => {
    // Prévenir avant de vider un panier non vide
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (
      savedCart &&
      savedCart !== "[]" &&
      !window.confirm("Commencer une nouvelle commande ? Votre panier sera vidé.")
    ) {
      return;
    }

    navigate("/menu", {
      state: { newOrder: true }
    });
  };

  const handleSurprise = () => {
    navigate("/menu", {
      state: { surprise: true }
    });
  };

  return (
    <section className="quick-options">

      <div className="quick-options-header">
        <span className="section-label">
          L’EXPÉRIENCE PIZZA PETES
        </span>

        <h2>Composez votre expérience</h2>

        <p>
          Choisissez votre façon préférée de savourer nos pizzas.
        </p>
      </div>

      <div className="quick-options-container">

        {/* Première carte : Personnalisation */}

        <div className="quick-option-card">

          <div className="quick-option-image">
            <img
             src="https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=900"
              alt="Pizza fraîchement préparée"
            />

            <span className="image-tag">
              VOTRE CRÉATION
            </span>
          </div>

          <div className="quick-option-content">

            <h3>Créez votre pizza</h3>

            <p>
              Choisissez votre taille, votre pâte et vos
              ingrédients préférés pour créer une pizza
              qui vous ressemble.
            </p>

            <button
              className="quick-option-btn"
              onClick={handleCustomize}
              type="button"
            >
              Personnaliser ma pizza
              <span>→</span>
            </button>

          </div>
        </div>

        {/* Deuxième carte : Surprise */}

        <div className="quick-option-card">

          <div className="quick-option-image">
            <img
           src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900"
              alt="Délicieuse pizza italienne"
            />

            <span className="image-tag surprise-tag">
              LE CHOIX DU CHEF
            </span>
          </div>

          <div className="quick-option-content">

            <h3>Laissez-vous surprendre</h3>

            <p>
              Envie de découvrir de nouvelles saveurs ?
              Laissez-nous choisir une délicieuse pizza
              pour vous !
            </p>

            <button
              className="quick-option-btn surprise-btn"
              onClick={handleSurprise}
              type="button"
            >
              Surprenez-moi
              <span>→</span>
            </button>

          </div>
        </div>

        {/* Troisième carte : Re-order my fave */}

        <div className="quick-option-card">

          <div className="quick-option-image">
            <img
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900"
              alt="Votre pizza préférée"
            />

            <span className="image-tag">
              VOTRE FAVORITE
            </span>
          </div>

          <div className="quick-option-content">

            <h3>Re-order my fave</h3>

            <p>
              Retrouvez votre pizza la plus commandée et
              ajoutez-la au panier en un clic.
            </p>

            <button
              className="quick-option-btn"
              onClick={handleReorderFave}
              disabled={favoriteLoading}
              type="button"
            >
              {favoriteLoading ? "Chargement..." : "Recommander ma favorite"}
              <span>→</span>
            </button>

            {favoriteMessage && (
              <p className="quick-option-message">{favoriteMessage}</p>
            )}

          </div>
        </div>

      </div>

      {pickerOpen && (
        <FavoritePickerModal
          orders={favoriteOrders}
          onClose={() => setPickerOpen(false)}
          onSelect={reorderFavoriteOrder}
        />
      )}
    </section>
  );
}

export default QuickOptions;