"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { trackPromoOutboundClick } from "../lib/analytics";

type PromoOutboundLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  bank: string;
  category: string;
  promoTitle: string;
  children: ReactNode;
};

export default function PromoOutboundLink({
  bank,
  category,
  promoTitle,
  children,
  onClick,
  ...props
}: PromoOutboundLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        trackPromoOutboundClick({
          bank,
          category,
          promo_title: promoTitle,
          source_page: window.location.pathname,
        });
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
