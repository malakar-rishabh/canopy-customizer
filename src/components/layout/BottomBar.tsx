
import { useEffect, useState } from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";

import { useConfiguratorStore } from "../store/configuratorStore";
import {
  calculatePricing,
  formatPrice,
} from "../services/pricingService";

interface BottomBarProps {
  activeStep: number;
  onContinue: () => void;
}

export default function BottomBar({
  activeStep,
  onContinue,
}: BottomBarProps) {
  const premiumFabric = useConfiguratorStore(
    (state) => state.premiumFabric
  );

  const additionalSidePanels = useConfiguratorStore(
    (state) => state.additionalSidePanels
  );

  const artworks = useConfiguratorStore(
    (state) => state.artworks
  );

  const [total, setTotal] = useState(10000);

  useEffect(() => {
    let active = true;

    calculatePricing({
      premiumFabric,
      additionalSidePanels,
      artworks,
    }).then((result) => {
      if (active) setTotal(result.total);
    });

    return () => {
      active = false;
    };
  }, [premiumFabric, additionalSidePanels, artworks]);

  return (
    <footer className="bottom-bar">
      <div className="save-status">
        <CheckCircle2 size={28} />
        <div>
          <strong>Configuration saved</strong>
          <small>Your design is ready to continue.</small>
        </div>
      </div>

      <div className="bottom-price">
        <span>Total price</span>
        <strong>{formatPrice(total)}</strong>
      </div>

      <button
        type="button"
        className="continue-button"
        onClick={onContinue}
        disabled={activeStep >= 3}
      >
        {activeStep >= 3 ? "Final Review" : "Continue"}
        <ArrowRight size={18} />
      </button>
    </footer>
  );
}
