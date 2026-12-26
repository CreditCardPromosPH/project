export type PromoOutboundClick = {
  bank: string;
  category: string;
  promo_title: string;
  source_page: string;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackPromoOutboundClick(payload: PromoOutboundClick) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", "promo_outbound_click", {
      bank: payload.bank,
      category: payload.category,
      promo_title: payload.promo_title,
      source_page: payload.source_page,
      transport_type: "beacon",
    });
  } catch {
    // Tracking must never delay or block outbound navigation.
  }
}
