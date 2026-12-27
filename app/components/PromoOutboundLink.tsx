"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { trackPromoOutboundClick } from "../lib/analytics";

type PromoOutboundLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  bank: string;
  category: string;
  promoTitle: string;
  placement?: string;
  isAffiliate?: boolean;
  children: ReactNode;
};

export default function PromoOutboundLink({
  bank,
  category,
  promoTitle,
  placement,
  isAffiliate,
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
          destination_url: props.href ?? "",
          placement,
          is_affiliate: isAffiliate || Boolean(props.rel?.includes("sponsored")),
        });
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
