import {
  createContext,
  useState,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

// Le panier est stocké dans le navigateur : on le vide quand on change de compte
const CART_KEY = "pizza-petes-cart";
const CART_OWNER_KEY = "pizza-petes-cart-owner";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (authService.isAuthenticated()) {
      return authService.getCurrentUser();
    }

    return null;
  });

  // Connexion
  const login = async (credentials) => {
    const response = await authService.login(credentials);

    const currentUser =
      response.user || authService.getCurrentUser();

    // Nouveau compte (différent du précédent) : panier vide
    try {
      const ownerId = String(currentUser?.id ?? currentUser?.email ?? "");
      const previousOwner = localStorage.getItem(CART_OWNER_KEY);

      if (previousOwner && previousOwner !== ownerId) {
        localStorage.removeItem(CART_KEY);
      }

      localStorage.setItem(CART_OWNER_KEY, ownerId);
    } catch {
      // stockage indisponible : on ignore
    }

    setUser(currentUser);

    return response;
  };

  // Déconnexion
  const logout = () => {
    authService.logout();

    // Vider le panier à la déconnexion
    try {
      localStorage.removeItem(CART_KEY);
      localStorage.removeItem(CART_OWNER_KEY);
    } catch {
      // stockage indisponible : on ignore
    }

    setUser(null);
  };

  // Mise à jour des informations utilisateur
  const updateUser = (updatedData) => {
    setUser((currentUser) => {
      if (!currentUser) {
        return null;
      }

      const updatedUser = {
        ...currentUser,
        ...updatedData,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      return updatedUser;
    });
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;