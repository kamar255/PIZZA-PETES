import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import {
  MapPin,
  User,
  Mail,
  Phone,
  Pencil,
  LogOut,
  Heart,
  ClipboardList,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import Button from "../../components/common/Button";

import orderService from "../../services/orderService";
import { addOrderItemsToCart } from "../../utils/cart";
import ClientNotificationBell from "../../components/notification/ClientNotificationBell";

import "./Profile.css";

function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [favoritePizza, setFavoritePizza] = useState(null);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [favoriteError, setFavoriteError] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Récupérer la pizza favorite du client
  const handleFavoritePizza = async () => {
    try {
      setFavoriteLoading(true);
      setFavoriteError("");
      setFavoritePizza(null);

      const data = await orderService.getFavoritePizza();

      setFavoritePizza(data);
    } catch (error) {
      console.log("ERREUR FAVORITE :", error);
      console.log("STATUS :", error.response?.status);
      console.log("DATA :", error.response?.data);

      setFavoriteError(
        error.response?.data?.message ||
        error.message ||
        "Impossible de récupérer votre pizza favorite."
      );
    } finally {
      setFavoriteLoading(false);
    }
  };

  // PP8.6 : ajouter la pizza favorite au panier
  const handleAddFavoriteToCart = async () => {
    if (!favoritePizza) return;

    try {
      await addOrderItemsToCart([favoritePizza], true);
      navigate("/menu");
    } catch (err) {
      setFavoriteError(err.message || "Impossible d'ajouter la pizza au panier.");
    }
  };

  if (!user) {
    return (
      <main className="auth-page">
        <p>Impossible de récupérer votre profil.</p>

        <Link to="/login">
          Se connecter
        </Link>
      </main>
    );
  }

  const fullName = [
    user.firstName,
    user.lastName,
  ]
    .filter(Boolean)
    .join(" ") || "Client";

  const role = user.role || "CLIENT";

  return (
    <div className="app">
      <Navbar cartCount={0} onOpenCart={() => {}} />
      <ClientNotificationBell />
      <main className="profile-page">

        <section className="profile-heading">
          <span className="section-label">
            <span></span>
            ESPACE CLIENT
          </span>

          <h1>
            Mon <span>profil.</span>
          </h1>

          <p>
            Gérez vos informations personnelles et vos commandes.
          </p>
        </section>

        <section className="profile-card">

          <div className="profile-avatar">
            <User size={42} />
          </div>

          <h2>{fullName}</h2>

          <p className="profile-role">
            {role === "ADMIN"
              ? "Administrateur Pizza Pete's"
              : "Client Pizza Pete's"}
          </p>

          <div className="profile-information">

            <div className="profile-info-item">
              <Mail size={20} />

              <div>
                <span>Adresse e-mail</span>
                <strong>
                  {user.email || "Non renseignée"}
                </strong>
              </div>
            </div>

            <div className="profile-info-item">
              <Phone size={20} />

              <div>
                <span>Téléphone</span>
                <strong>
                  {user.phone || "Non renseigné"}
                </strong>
              </div>
            </div>

            <div className="profile-info-item">
              <MapPin size={20} />

              <div>
                <span>Adresse</span>
                <strong>{user.address || "Non renseignée"}</strong>
              </div>
            </div>

          </div>

          <div className="profile-actions">

            <Link
              to="/profile/edit"
              className="primary-button"
            >
              <Pencil size={17} />
              Modifier mon profil
            </Link>

            <Link
              to="/profile/orders"
              className="primary-button"
            >
              <ClipboardList size={17} />
              Historique des commandes
            </Link>

            <Link
              to="/profile/tracking"
              className="primary-button"
            >
              Suivi de commande
            </Link>

            <Link
              to="/profile/favorites"
              className="primary-button"
            >
              <Heart size={17} />
              Commandes favorites
            </Link>

            <Button
              type="button"
              variant="secondary"
              onClick={handleFavoritePizza}
              disabled={favoriteLoading}
            >
              <Heart size={17} />
              {favoriteLoading
                ? "Chargement..."
                : "Re-order my fave"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Se déconnecter
            </Button>

          </div>

          {favoriteError && (
            <p className="error-message">
              {favoriteError}
            </p>
          )}

          {favoritePizza && (
            <div className="favorite-pizza">

              <h3>Votre pizza favorite ❤️</h3>

              {favoritePizza.imageUrl && (
                <img
                  src={favoritePizza.imageUrl}
                  alt={favoritePizza.pizzaName}
                  width="150"
                />
              )}

              <h4>{favoritePizza.pizzaName}</h4>

              <p>
                Taille : {favoritePizza.sizeName}
              </p>

              <p>
                Pâte : {favoritePizza.doughName}
              </p>

              <p>
                Quantité : {favoritePizza.quantity}
              </p>

              <p>
                Prix : {favoritePizza.unitPrice} DT
              </p>

              <Button type="button" onClick={handleAddFavoriteToCart}>
                Ajouter au panier
              </Button>

            </div>
          )}

        </section>

      </main>

      <Footer />
    </div>
  );
}

export default Profile;