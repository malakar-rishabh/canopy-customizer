
import type { Artwork } from "../types/configurator";

export interface PricingInput {
  premiumFabric: boolean;
  additionalSidePanels: number;
  artworks: Artwork[];
}

export interface PriceLineItem {
  id: string;
  label: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface PricingResult {
  items: PriceLineItem[];
  subtotal: number;
  total: number;
}

const PRICES = {
  basicTent: 10000,
  premiumFabric: 2000,
  logoPrinting: 500,
  additionalSidePanel: 1000,
};

export async function calculatePricing(
  input: PricingInput
): Promise<PricingResult> {
  const items: PriceLineItem[] = [
    {
      id: "basic-tent",
      label: "Basic canopy tent",
      quantity: 1,
      unitPrice: PRICES.basicTent,
      total: PRICES.basicTent,
    },
  ];

  if (input.premiumFabric) {
    items.push({
      id: "premium-fabric",
      label: "Premium fabric",
      quantity: 1,
      unitPrice: PRICES.premiumFabric,
      total: PRICES.premiumFabric,
    });
  }

  if (input.artworks.length > 0) {
    items.push({
      id: "logo-printing",
      label: "Logo / artwork printing",
      quantity: 1,
      unitPrice: PRICES.logoPrinting,
      total: PRICES.logoPrinting,
    });
  }

  if (input.additionalSidePanels > 0) {
    items.push({
      id: "additional-side-panels",
      label: "Additional side panels",
      quantity: input.additionalSidePanels,
      unitPrice: PRICES.additionalSidePanel,
      total:
        input.additionalSidePanels *
        PRICES.additionalSidePanel,
    });
  }

  const total = items.reduce(
    (sum, item) => sum + item.total,
    0
  );

  // Mock API response. Replace this with your real pricing endpoint later.
  return Promise.resolve({
    items,
    subtotal: total,
    total,
  });
}

export const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
