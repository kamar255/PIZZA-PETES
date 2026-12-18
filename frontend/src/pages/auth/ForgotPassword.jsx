import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound } from "lucide-react";

import authService from "../../services/authService";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resetToken, setResetToken] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setResetToken("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Le format de l'adresse e-mail est invalide.");
      return;
    }

    setLoading(true);

    try {
      const data = await authService.forgotPassword(email.trim());

      setMessage(data?.message || "Demande envoyée.");
      setResetToken(data?.resetToken || "");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible d'envoyer la demande. Réessayez."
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

            <h1>Mot de passe oublié</h1>

            <p>
              Saisissez votre adresse e-mail pour réinitialiser votre
              mot de passe.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <Input
              label="Adresse e-mail"
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="exemple@email.com"
              required
              disabled={loading}
            />

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            {message && (
              <p className="auth-success" role="status">
                {message}
              </p>
            )}

            {resetToken && (
              <p className="auth-success">
                <Link to={`/reset-password?token=${resetToken}`}>
                  Cliquez ici pour choisir un nouveau mot de passe
                </Link>
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
            >
              Réinitialiser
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

export default ForgotPassword;
