import { useState } from "react";
import { useNavigate } from "react-router-dom";

import authService from "../../services/authService";
import RegisterForm from "../../components/auth/RegisterForm";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    address: "",
    city: "",
    state: "",
    phone: "",
    password: "",
    confirmPassword: "",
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

    if (
      formData.password.length < 8 ||
      !/[A-Za-z]/.test(formData.password) ||
      !/\d/.test(formData.password)
    ) {
      setError(
        "Le mot de passe doit contenir au moins 8 caractères, dont une lettre et un chiffre."
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);

    try {
      // On n'envoie pas confirmPassword au backend
      // eslint-disable-next-line no-unused-vars
      const { confirmPassword, ...payload } = formData;

      await authService.register({
        ...payload,
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        email: payload.email.trim(),
        address: payload.address.trim(),
        city: payload.city.trim(),
        phone: payload.phone.trim(),
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Compte créé avec succès. Vous pouvez vous connecter.",
        },
      });
    } catch (err) {
      console.error("Erreur d'inscription :", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Impossible de créer le compte."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      {/* PANNEAU VISUEL */}
      <section className="auth-visual">
        <div className="auth-logo">Pizza Pete's</div>

        <div className="auth-visual-content">
          <h1>
            Le goût de l'Italie,
            <br />
            chez vous.
          </h1>

          <p>
            Découvrez nos pizzas artisanales, préparées avec passion et des
            ingrédients soigneusement sélectionnés.
          </p>
        </div>
      </section>

      {/* FORMULAIRE D'INSCRIPTION */}
      <section className="auth-form-container">
        <RegisterForm
          formData={formData}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          error={error}
          loading={loading}
        />
      </section>
    </main>
  );
}

export default Register;