
import { Clock } from "lucide-react";


import "./DeliveryBanner.css";
function DeliveryBanner() {
  return (
    <section className="delivery-banner">
      <div>
        <div className="section-label">
          <span></span>
          UNE ENVIE DE PIZZA ?
        </div>

        <h2>
          Votre bonheur,
          <br />
          <span>livré chez vous.</span>
        </h2>
      </div>

      <Clock
        className="delivery-icon"
        size={90}
      />
    </section>
  );
}

export default DeliveryBanner;
