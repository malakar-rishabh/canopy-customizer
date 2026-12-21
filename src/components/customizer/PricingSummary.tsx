
import { useEffect, useState } from "react";
import { Check, IndianRupee } from "lucide-react";

import { useConfiguratorStore } from "../store/configuratorStore";
import {
  calculatePricing,
  formatPrice,
  type PricingResult,
} from "../services/pricingService";

export default function PricingSummary() {
  const premiumFabric = useConfiguratorStore(
    (state) => state.premiumFabric
  );

  const additionalSidePanels = useConfiguratorStore(
    (state) => state.additionalSidePanels
  );

  const artworks = useConfiguratorStore(
    (state) => state.artworks
  );

  const setPremiumFabric = useConfiguratorStore(
    (state) => state.setPremiumFabric
  );

  const setAdditionalSidePanels = useConfiguratorStore(
    (state) => state.setAdditionalSidePanels
  );

  const [pricing, setPricing] = useState<PricingResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    setLoading(true);

    calculatePricing({
      premiumFabric,
      additionalSidePanels,
      artworks,
    }).then((result) => {
      if (active) {
        setPricing(result);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [premiumFabric, additionalSidePanels, artworks]);

  return (
    <section className="pricing-summary">
      <div className="pricing-title">
        <div>
          <h3>Customize your pricing</h3>
          <p>Choose options to update your total.</p>
        </div>
        <IndianRupee size={22} />
      </div>

      <label className="pricing-option">
        <span>
          <strong>Premium fabric</strong>
          <small>Upgrade to premium-quality fabric</small>
        </span>

        <span className="pricing-option-right">
          <strong>+₹2,000</strong>
          <input
            type="checkbox"
            checked={premiumFabric}
            onChange={(event) =>
              setPremiumFabric(event.target.checked)
            }
          />
        </span>
      </label>

      <div className="pricing-option">
        <span>
          <strong>Additional side panels</strong>
          <small>₹1,000 per additional panel</small>
        </span>

        <select
          aria-label="Number of additional side panels"
          value={additionalSidePanels}
          onChange={(event) =>
            setAdditionalSidePanels(Number(event.target.value))
          }
        >
          {[0, 1, 2, 3, 4].map((quantity) => (
            <option key={quantity} value={quantity}>
              {quantity}
            </option>
          ))}
        </select>
      </div>

      <div className="pricing-divider" />

      <h4>Price breakdown</h4>

      {loading && !pricing ? (
        <p>Calculating price...</p>
      ) : (
        <>
          {pricing?.items.map((item) => (
            <div className="pricing-line" key={item.id}>
              <span>
                {item.label}
                {item.quantity > 1 ? ` × ${item.quantity}` : ""}
              </span>
              <strong>{formatPrice(item.total)}</strong>
            </div>
          ))}

          <div className="pricing-total">
            <span>Total price</span>
            <strong>
              {formatPrice(pricing?.total ?? 10000)}
            </strong>
          </div>
        </>
      )}

      <p className="pricing-note">
        <Check size={14} />
        Logo printing is included automatically when artwork is uploaded.
      </p>
    </section>
  );
}
