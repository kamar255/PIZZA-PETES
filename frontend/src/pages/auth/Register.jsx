
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import authService from "../../services/authService";
import RegisterForm from "../../components/auth/RegisterForm";


function Register() {

    const navigate = useNavigate();

    // Données du formulaire d'inscription
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        address: "",
        city: "",
        state: "",
        password: "",
        confirmPassword: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    // Modifier les valeurs des champs
    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));

    };

<<<<<<< HEAD
=======
    if (
      formData.password.length < 6 ||
      !/[A-Za-z]/.test(formData.password) ||
      !/\d/.test(formData.password)
    ) {
      setError(
        "Le mot de passe doit contenir au moins 6 caractères, dont une lettre et un chiffre."
      );
      return;
    }
>>>>>>> origin/nouhe-geusmi

    // Vérifier et envoyer le formulaire
    const handleSubmit = async (event) => {

        event.preventDefault();
        setError("");


        // Vérifier les champs obligatoires
        if (
            !formData.firstName.trim() ||
            !formData.lastName.trim() ||
            !formData.email.trim() ||
            !formData.address.trim() ||
            !formData.city.trim() ||
            !formData.state.trim() ||
            !formData.password ||
            !formData.confirmPassword
        ) {

            setError("Tous les champs obligatoires doivent être remplis.");
            return;

        }


        // Vérifier le format de l'adresse email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(formData.email.trim())) {

            setError("Le format de l'adresse e-mail est invalide.");
            return;

        }


        // Vérifier la confirmation du mot de passe
        if (formData.password !== formData.confirmPassword) {

            setError("Les mots de passe ne correspondent pas.");
            return;

        }


        // Vérifier la sécurité du mot de passe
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


        setLoading(true);

        try {

            // Préparer les données à envoyer au backend
            const userData = {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                email: formData.email.trim(),
                address: formData.address.trim(),
                city: formData.city.trim(),
                state: formData.state.trim(),
                password: formData.password,
            };


            // Appeler le service d'inscription
            await authService.register(userData);


            // Rediriger vers la page de connexion
            navigate("/login", {
                state: {
                    message: "Votre compte a été créé. Connectez-vous.",
                },
            });

        } catch (error) {

            console.error("Erreur d'inscription :", error);

            setError(
                error.response?.data?.message ||
                (typeof error.response?.data === "string"
                    ? error.response.data
                    : "Impossible de créer le compte. Vérifiez vos informations.")
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <main className="auth-page">

            {/* Section visuelle */}
            <section className="auth-visual">

                <div className="auth-logo">
                    Pizza Pete's
                </div>

                <div className="auth-visual-content">

                    <h1>
                        Rejoignez notre
                        <br />
                        univers gourmand.
                    </h1>

                    <p>
                        Créez votre compte Pizza Pete's et profitez
                        de nos pizzas artisanales, préparées avec
                        passion et des ingrédients de qualité.
                    </p>

                </div>

            </section>


            {/* Formulaire d'inscription */}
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
