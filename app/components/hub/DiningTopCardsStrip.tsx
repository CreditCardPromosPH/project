import Link from "next/link";
import { ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { BANKS } from "../../data/banks";
import { getAcquisitionOffers } from "../../lib/promos-engine";
import type { Promo } from "../../lib/schema";
import PromoOutboundLink from "../PromoOutboundLink";
import BankLogoBadge from "./BankLogoBadge";
import styles from "./hub.module.css";

/**
 * Drop affiliate application URLs here once approved (e.g. Involve Asia / Moneymax).
 * When left empty, the button routes cleanly to that bank's NAFFL / Welcome Gift hub.
 */
const AFFILIATE_APPLY_URLS: Partial<Record<string, string>> = {
  // metrobank: "https://invl.io/...",
  // bpi: "https://invl.io/...",
  // bdo: "https://invl.io/...",
  // unionbank: "https://invl.io/...",
  // rcbc: "https://invl.io/...",
};

const BANK_NAFFL_HUB: Record<string, string> = {
  bpi: "/bpi-naffl-credit-card-promo",
  bdo: "/bdo-naffl-credit-card-promo",
  metrobank: "/metrobank-naffl-credit-card-promo",
  rcbc: "/rcbc-naffl-credit-card-promo",
  unionbank: "/unionbank-naffl-credit-card-promo",
};

const BANK_DINING_HUB: Record<string, string> = {
  bpi: "/bpi-dining-credit-card-promos",
  bdo: "/bdo-dining-credit-card-promos",
  metrobank: "/metrobank-dining-credit-card-promos",
  rcbc: "/rcbc-dining-credit-card-promos",
  eastwest: "/eastwest-dining-credit-card-promos",
  unionbank: "/unionbank-dining-credit-card-promos",
};

export default function DiningTopCardsStrip({
  allPromos,
  today,
}: {
  allPromos: Promo[];
  today: string;
}) {
  const activePromos = allPromos.filter((p) => p.status !== "expired");
  const fiftyOffCounts = new Map<string, number>();
  const totalDiningCounts = new Map<string, number>();

  for (const promo of activePromos) {
    if (promo.category_tags.includes("50-off-dining")) {
      fiftyOffCounts.set(promo.bank_id, (fiftyOffCounts.get(promo.bank_id) ?? 0) + 1);
    }
    if (promo.category_tags.includes("dining") || promo.category_tags.includes("50-off-dining")) {
      totalDiningCounts.set(promo.bank_id, (totalDiningCounts.get(promo.bank_id) ?? 0) + 1);
    }
  }

  const activeOffers = getAcquisitionOffers(["naffl", "cashback_welcome", "welcome_gift"], today).filter(
    (o) => o.status !== "expired",
  );

  const rankedBanks = BANKS.filter((b) => b.is_major_tier2 && (fiftyOffCounts.get(b.id) ?? 0) > 0)
    .map((bank) => {
      const bankOffers = activeOffers.filter((o) => o.bank_id === bank.id);
      const nafflOffer = bankOffers.find((o) => o.offer_type === "naffl");
      const welcomeOffer = bankOffers.find((o) => o.offer_type !== "naffl");
      const badge = nafflOffer
        ? "NAFFL Promo Active"
        : welcomeOffer
          ? welcomeOffer.bank_id === "bdo"
            ? "Up to ₱8,000 Welcome Cashback"
            : "Welcome Gift Active"
          : null;

      return {
        bank,
        fiftyOffCount: fiftyOffCounts.get(bank.id) ?? 0,
        totalDiningCount: totalDiningCounts.get(bank.id) ?? 0,
        badge,
        affiliateUrl: AFFILIATE_APPLY_URLS[bank.id],
        applyHubPath: BANK_NAFFL_HUB[bank.id] ?? "/no-annual-fee-for-life-credit-cards-ph",
        diningHubPath: BANK_DINING_HUB[bank.id] ?? bank.hub_path,
      };
    })
    .sort((a, b) => b.fiftyOffCount - a.fiftyOffCount || b.totalDiningCount - a.totalDiningCount)
    .slice(0, 4);

  if (rankedBanks.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="top-dining-cards-heading">
      <div className={styles.sectionHeader}>
        <div>
          <h2 id="top-dining-cards-heading">Top Banks for 50% Off Dining Right Now</h2>
          <p className={styles.sectionSub}>
            Ranked live by active 50%-off dining promos in our directory. Don&apos;t have one of these cards yet? Check current NAFFL and welcome offers below.
          </p>
        </div>
        <Link href="/no-annual-fee-for-life-credit-cards-ph">Compare all NAFFL cards</Link>
      </div>

      <div className={styles.topDiningGrid}>
        {rankedBanks.map((item) => (
          <article className={styles.topDiningCard} key={item.bank.id}>
            <div className={styles.topDiningHead}>
              <BankLogoBadge
                name={item.bank.short_name}
                logoUrl={item.bank.logo_url}
                brandColor={item.bank.brand_color}
              />
              {item.badge && (
                <span className={styles.topDiningBadge}>
                  <Sparkles size={12} aria-hidden="true" />
                  {item.badge}
                </span>
              )}
            </div>

            <div className={styles.topDiningStats}>
              <strong>
                {item.fiftyOffCount} active 50%-off dining {item.fiftyOffCount === 1 ? "deal" : "deals"}
              </strong>
              <span>{item.totalDiningCount.toLocaleString()} total dining promos tracked</span>
            </div>

            <div className={styles.topDiningActions}>
              {item.affiliateUrl ? (
                <PromoOutboundLink
                  className={styles.primaryAction}
                  href={item.affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  bank={item.bank.short_name}
                  category="50-off-dining"
                  promoTitle={`Apply ${item.bank.short_name} Card (Top Dining)`}
                  placement="top_dining_strip"
                  isAffiliate
                >
                  <span>Apply for {item.bank.short_name} Card</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </PromoOutboundLink>
              ) : (
                <Link className={styles.primaryAction} href={item.applyHubPath}>
                  <span>
                    {item.badge === "NAFFL Promo Active"
                      ? `See ${item.bank.short_name} NAFFL Offer`
                      : `See ${item.bank.short_name} Sign-Up Offer`}
                  </span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              )}
              <Link className={styles.secondaryAction} href={item.diningHubPath}>
                <span>Browse {item.bank.short_name} Dining</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
