import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { KeyRound } from "lucide-react";

import authService from "../../services/authService";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("Lien de réinitialisation invalide.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    if (
      password.length < 8 ||
      !/[A-Za-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      setError(
        "Le mot de passe doit contenir au moins 8 caractères, dont une lettre et un chiffre."
      );
      return;
    }

    setLoading(true);

    try {
      await authService.resetPassword(token, password);

      navigate("/login", {
        replace: true,
        state: {
          message:
            "Mot de passe réinitialisé. Connectez-vous avec le nouveau.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de réinitialiser le mot de passe."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-form-container">
        <div className="auth-card">
          <div className="auth-heading">
            <div className="auth-icon">
              <KeyRound size={30} />
            </div>

            <h1>Nouveau mot de passe</h1>
          </div>

          <form onSubmit={handleSubmit}>
            <Input
              label="Nouveau mot de passe"
              type="password"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={loading}
            />

            <Input
              label="Confirmer le mot de passe"
              type="password"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              disabled={loading}
            />

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
            >
              Enregistrer
            </Button>
          </form>

          <Link to="/login" className="auth-back">
            ← Retour à la connexion
          </Link>
        </div>
      </section>
    </main>
  );
}

export default ResetPassword;
