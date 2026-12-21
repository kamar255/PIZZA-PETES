import { Link } from "react-router-dom";
import { UserPlus } from "lucide-react";

import Input from "../common/Input";
import Button from "../common/Button";


import "./RegisterForm.css";
function RegisterForm({
  formData,
  handleChange,
  handleSubmit,
  error,
  loading,
}) {
  return (
    <div className="auth-card">
      <div className="auth-heading">
        <div className="auth-icon">
          <UserPlus size={30} />
        </div>

        <span className="auth-eyebrow">
          BIENVENUE CHEZ PIZZA PETE'S
        </span>

        <h1>Créer votre compte</h1>

        <p>
          Rejoignez notre univers gourmand et découvrez
          nos pizzas artisanales.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="auth-register-grid">
          <Input
            label="Prénom"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="Votre prénom"
            required
            disabled={loading}
          />

          <Input
            label="Nom"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="Votre nom"
            required
            disabled={loading}
          />
        </div>

        <Input
          label="Adresse e-mail"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="exemple@email.com"
          required
          disabled={loading}
        />

  {/* Adresse */}
    <div className="form-group">
    <label htmlFor="address">Adresse *</label>

    <input
        type="text"
        id="address"
        name="address"
        value={formData.address}
        onChange={handleChange}
        placeholder="Votre adresse"
        required
    />
</div>

{/* Ville */}
<div className="form-group">
    <label htmlFor="city">Ville *</label>

    <input
        type="text"
        id="city"
        name="city"
        value={formData.city}
        onChange={handleChange}
        placeholder="Votre ville"
        required
    />
</div>

{/* État / Gouvernorat */}
<div className="form-group">
    <label htmlFor="state">État / Gouvernorat *</label>

    <select
        id="state"
        name="state"
        value={formData.state}
        onChange={handleChange}
        required
    >
        <option value="">Sélectionnez votre gouvernorat</option>
        <option value="Tunis">Tunis</option>
        <option value="Ariana">Ariana</option>
        <option value="Ben Arous">Ben Arous</option>
        <option value="Manouba">Manouba</option>
        <option value="Nabeul">Nabeul</option>
        <option value="Zaghouan">Zaghouan</option>
        <option value="Bizerte">Bizerte</option>
        <option value="Béja">Béja</option>
        <option value="Jendouba">Jendouba</option>
        <option value="Kef">Kef</option>
        <option value="Siliana">Siliana</option>
        <option value="Sousse">Sousse</option>
        <option value="Monastir">Monastir</option>
        <option value="Mahdia">Mahdia</option>
        <option value="Sfax">Sfax</option>
        <option value="Kairouan">Kairouan</option>
        <option value="Kasserine">Kasserine</option>
        <option value="Sidi Bouzid">Sidi Bouzid</option>
        <option value="Gabès">Gabès</option>
        <option value="Médenine">Médenine</option>
        <option value="Tataouine">Tataouine</option>
        <option value="Gafsa">Gafsa</option>
        <option value="Tozeur">Tozeur</option>
        <option value="Kébili">Kébili</option>
    </select>
</div>


        <Input
          label="Numéro de téléphone"
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="Votre numéro de téléphone"
          required
          disabled={loading}
        />

        <Input
          label="Mot de passe"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="8 caractères minimum, avec une lettre et un chiffre"
          required
          disabled={loading}
        />

        <Input
          label="Confirmer le mot de passe"
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Répétez votre mot de passe"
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
          Créer mon compte
        </Button>
      </form>

      <p className="auth-footer">
        Vous avez déjà un compte ?{" "}
        <Link to="/login">Se connecter</Link>
      </p>

      <Link to="/" className="auth-back">
        ← Retour à l'accueil
      </Link>
    </div>
  );
}

export default RegisterForm;