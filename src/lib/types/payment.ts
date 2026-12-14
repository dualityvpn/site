export type BillingCycle = 'monthly' | 'yearly';

/** A product's price with a payment method outside the stores and Stripe (user-api `GET /payments/methods`). */
export type PaymentMethodPrice = {
  product_id: string;
  access_level: string;
  period_months: number;
  price: number;
  currency: string;
};

/** A payment method of the catalogue; the id means nothing to the site. `available` false: shown, not payable yet. */
export type PaymentMethodOffer = {
  method_id: string;
  label: string;
  available: boolean;
  prices: PaymentMethodPrice[];
};

/** A method as the site shows it: user-api's offer and the address of its icon, when this build has one. */
export type PaymentMethodOption = PaymentMethodOffer & { icon: string | null };

export type ExternalCheckout = { payment_url: string };
