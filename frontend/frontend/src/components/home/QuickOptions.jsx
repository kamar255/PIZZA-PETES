
import { useNavigate } from "react-router-dom";
import "./QuickOptions.css";

function QuickOptions() {
  const navigate = useNavigate();

  const handleCustomize = () => {
    navigate("/menu", {
      state: { newOrder: true }
    });
  };

  const handleSurprise = () => {
    navigate("/menu", {
      state: { surprise: true }
    });
  };

  // PP6.2 : Recommander la dernière commande passée
  const handleReorder = () => {
    navigate("/menu", {
      state: { reorder: true }
    });
  };

  return (
    <section className="quick-options">

      <div className="quick-options-header">
        <span className="section-label">
          L’EXPÉRIENCE PIZZA PETES
        </span>

        <h2>Composez votre expérience</h2>

        <p>
          Choisissez votre façon préférée de savourer nos pizzas.
        </p>
      </div>

      <div className="quick-options-container">

        {/* Première carte : Personnalisation */}

        <div className="quick-option-card">

          <div className="quick-option-image">
            <img
             src="https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=900"
              alt="Pizza fraîchement préparée"
            />

            <span className="image-tag">
              VOTRE CRÉATION
            </span>
          </div>

          <div className="quick-option-content">

            <h3>Créez votre pizza</h3>

            <p>
              Choisissez votre taille, votre pâte et vos
              ingrédients préférés pour créer une pizza
              qui vous ressemble.
            </p>

            <button
              className="quick-option-btn"
              onClick={handleCustomize}
              type="button"
            >
              Personnaliser ma pizza
              <span>→</span>
            </button>

          </div>
        </div>

        {/* Deuxième carte : Surprise */}

        <div className="quick-option-card">

          <div className="quick-option-image">
            <img
           src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900"
              alt="Délicieuse pizza italienne"
            />

            <span className="image-tag surprise-tag">
              LE CHOIX DU CHEF
            </span>
          </div>

          <div className="quick-option-content">

            <h3>Laissez-vous surprendre</h3>

            <p>
              Envie de découvrir de nouvelles saveurs ?
              Laissez-nous choisir une délicieuse pizza
              pour vous !
            </p>

            <button
              className="quick-option-btn surprise-btn"
              onClick={handleSurprise}
              type="button"
            >
              Surprenez-moi
              <span>→</span>
            </button>

          </div>
        </div>

        {/* Troisième carte : Re-order my fave */}
        <div className="quick-option-card">
          <div className="quick-option-image">
            <img
              src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=900"
              alt="Pizza préférée à recommander"
            />

            <span className="image-tag reorder-tag">
              VOTRE FAVORITE
            </span>
          </div>

          <div className="quick-option-content">
            <h3>Re-order my fave</h3>

            <p>
              Retrouvez votre dernière commande et commandez-la
              à nouveau en un seul clic.
            </p>

            <button
              className="quick-option-btn reorder-btn"
              onClick={handleReorder}
              type="button"
            >
              Recommander ma pizza
              <span>→</span>
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}

export default QuickOptions;
