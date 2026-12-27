export type PromoOutboundClick = {
  bank: string;
  category: string;
  promo_title: string;
  source_page: string;
  destination_url?: string;
  placement?: string;
  is_affiliate?: boolean;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackPromoOutboundClick(payload: PromoOutboundClick) {
  if (typeof window === "undefined") return;
  try {
    const baseParams = {
      bank: payload.bank,
      category: payload.category,
      promo_title: payload.promo_title,
      source_page: payload.source_page,
      destination_url: payload.destination_url ?? "",
      placement: payload.placement ?? "promo_link",
      link_type: payload.is_affiliate ? "affiliate" : "promo",
      transport_type: "beacon",
    };

    window.gtag?.("event", "promo_outbound_click", baseParams);

    if (payload.is_affiliate) {
      window.gtag?.("event", "affiliate_click", baseParams);
    }
  } catch {
    // Tracking must never delay or block outbound navigation.
  }
}
