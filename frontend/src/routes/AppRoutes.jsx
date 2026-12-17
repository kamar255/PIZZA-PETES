
import { Routes, Route } from "react-router-dom";

// Pages client
import Home from "../pages/client/Home";
import Menu from "../pages/client/Menu";
import Profile from "../pages/client/Profile";
import EditProfile from "../pages/client/EditProfile";
import OrderHistory from "../pages/client/OrderHistory";
import OrderDetails from "../pages/client/OrderDetails";
import OrderTracking from "../pages/client/OrderTracking";
import FavoriteOrders from "../pages/client/FavoriteOrders";

// Pages authentification
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";

// Pages administrateur
import Dashboard from "../pages/admin/Dashboard";
import ManagePizzas from "../pages/admin/ManagePizzas";
import ManageSizes from "../pages/admin/ManageSizes";
import ManageDoughs from "../pages/admin/ManageDoughs";
import ManageToppings from "../pages/admin/ManageToppings";
import ManageOrders from "../pages/admin/ManageOrders";
import ManageUsers from "../pages/admin/ManageUsers";

// Page livreur
import MesLivraisons from "../pages/livreur/MesLivraisons";

// Protection des routes
import ProtectedRoute from "../components/common/ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* PAGES PUBLIQUES */}
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* ESPACE CLIENT */}
      <Route element={<ProtectedRoute allowedRoles={["CLIENT"]} />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/edit" element={<EditProfile />} />

        <Route path="/profile/orders" element={<OrderHistory />} />
        <Route path="/order-history" element={<OrderHistory />} />

        <Route path="/profile/orders/:id" element={<OrderDetails />} />
        <Route path="/profile/tracking" element={<OrderTracking />} />
        <Route path="/profile/favorites" element={<FavoriteOrders />} />
      </Route>

      {/* ESPACE ADMINISTRATEUR */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/pizzas" element={<ManagePizzas />} />
        <Route path="/admin/sizes" element={<ManageSizes />} />
        <Route path="/admin/doughs" element={<ManageDoughs />} />
        <Route path="/admin/toppings" element={<ManageToppings />} />
        <Route path="/admin/orders" element={<ManageOrders />} />
        <Route path="/admin/users" element={<ManageUsers />} />
      </Route>

      {/* ESPACE LIVREUR */}
      <Route element={<ProtectedRoute allowedRoles={["LIVREUR"]} />}>
        <Route
          path="/livreur/livraisons"
          element={<MesLivraisons />}
        />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
