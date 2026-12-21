import { Menu, UserCircle } from "lucide-react";

import { useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import NotificationBell from "../notification/NotificationBell";

import "./AdminNavbar.css";

// Titre affiché selon la page
const PAGE_TITLES = {
  "/admin/pizzas": "Gestion des pizzas",
  "/admin/sizes": "Gestion des tailles",
  "/admin/doughs": "Gestion des pâtes",
  "/admin/toppings": "Gestion des garnitures",
  "/admin/orders": "Gestion des commandes",
  "/admin/users": "Gestion des utilisateurs",
};

function AdminNavbar({
  title,
  onMenuClick,
}) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const pageTitle = title || PAGE_TITLES[pathname] || "Tableau de bord";

  const fullName = [
    user?.firstName,
    user?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  const adminName =
    fullName ||
    user?.name ||
    user?.fullName ||
    user?.email ||
    "Administrateur";

  return (
    <header className="admin-navbar">

      <div className="admin-navbar-left">

        <button
          type="button"
          className="admin-menu-toggle"
          onClick={onMenuClick}
          aria-label="Ouvrir le menu"
          disabled={!onMenuClick}
        >
          <Menu size={23} />
        </button>

        <div className="admin-navbar-title">

          <h2>{pageTitle}</h2>

          <span>
            Bienvenue dans votre espace de gestion
          </span>

        </div>

      </div>

      <div className="admin-navbar-right">

        <NotificationBell />

        <div className="admin-profile">

          <div className="admin-profile-avatar">
            <UserCircle size={25} />
          </div>

          <div className="admin-profile-info">

            <strong>{adminName}</strong>

            <span>Administrateur</span>

          </div>

        </div>

      </div>

    </header>
  );
}


export default AdminNavbar;