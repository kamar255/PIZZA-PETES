
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import LoginForm from "../../components/auth/LoginForm";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await login(formData);
      const user = response?.user;

      if (!user) {
        throw new Error(
          "Les informations utilisateur n'ont pas été reçues."
        );
      }

      // Récupérer le rôle
      const role = user.role
        ?.replace("ROLE_", "")
        .toUpperCase();

      // Redirection selon le rôle
      if (role === "ADMIN") {
        navigate("/admin/dashboard", { replace: true });

      } else if (role === "LIVREUR") {
        navigate("/livreur/livraisons", { replace: true });

      } else if (role === "CLIENT") {
        navigate(
          location.state?.from?.pathname || "/",
          { replace: true }
        );

      } else {
        throw new Error("Rôle utilisateur non reconnu.");
      }

    } catch (error) {
      console.error("Erreur de connexion :", error);

      setError(
        error.response?.data?.message ||
        error.message ||
        "Adresse e-mail ou mot de passe incorrect."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">

      {/* PANNEAU VISUEL */}
      <section className="auth-visual">
        <div className="auth-logo">
          Pizza Pete's
        </div>

        <div className="auth-visual-content">
          <h1>
            Le goût de l'Italie,
            <br />
            chez vous.
          </h1>

          <p>
            Découvrez nos pizzas artisanales, préparées avec
            passion et des ingrédients soigneusement sélectionnés.
          </p>
        </div>
      </section>

      {/* FORMULAIRE DE CONNEXION */}
      <section className="auth-form-container">
        <LoginForm
          formData={formData}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          error={error}
          loading={loading}
          successMessage={location.state?.message}
        />
      </section>

    </main>
  );
}

export default Login;
