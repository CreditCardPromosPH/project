"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { AcquisitionOffer } from "../../lib/schema";
import CopyShareButton from "../CopyShareButton";
import PromoOutboundLink from "../PromoOutboundLink";
import PromoImage from "../bank-guide/PromoImage";
import styles from "./hub.module.css";

function formatShortDate(value: string | null, bank: string) {
  if (!value) return `Check ${bank} dates`;
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return `Check ${bank} dates`;
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export default function AcquisitionOffersList({
  offers,
  heading,
  subtitle,
}: {
  offers: AcquisitionOffer[];
  heading: string;
  subtitle: string;
}) {
  const [selectedBank, setSelectedBank] = useState<string>("all");

  const availableBanks = useMemo(() => {
    const counts = new Map<string, { id: string; name: string; count: number }>();
    for (const offer of offers) {
      const existing = counts.get(offer.bank_id);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(offer.bank_id, { id: offer.bank_id, name: offer.bank_name, count: 1 });
      }
    }
    return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [offers]);

  const filteredOffers = useMemo(() => {
    if (selectedBank === "all") return offers;
    return offers.filter((o) => o.bank_id === selectedBank);
  }, [offers, selectedBank]);

  return (
    <section className={styles.section} aria-labelledby="acquisition-offers-heading">
      <div className={styles.sectionHeader}>
        <div>
          <h2 id="acquisition-offers-heading">{heading}</h2>
          <p className={styles.sectionSub}>{subtitle}</p>
        </div>
      </div>

      {availableBanks.length > 1 && (
        <div className={styles.filterToolbar}>
          <div className={styles.filterRow} role="group" aria-label="Filter offers by bank">
            <span className={styles.filterLabel}>Bank:</span>
            <button
              type="button"
              className={`${styles.chip} ${selectedBank === "all" ? styles.chipActive : ""}`}
              onClick={() => setSelectedBank("all")}
            >
              All Banks ({offers.length})
            </button>
            {availableBanks.map((bank) => (
              <button
                type="button"
                key={bank.id}
                className={`${styles.chip} ${selectedBank === bank.id ? styles.chipActive : ""}`}
                onClick={() => setSelectedBank(bank.id)}
              >
                {bank.name} ({bank.count})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Offer Cards with Official Banners */}
      <div className={styles.offerGrid}>
        {filteredOffers.map((offer) => (
          <article className={styles.offerCard} key={offer.id}>
            <div className={styles.promoMedia}>
              <PromoImage
                src={offer.image_url ?? ""}
                alt={`${offer.bank_name} credit card offer: ${offer.card_name}`}
                bank={offer.bank_name}
              />
            </div>
            <div className={styles.offerCardBody}>
              <div className={styles.badgeCluster}>
                <span className={styles.tableBankTag}>{offer.bank_name}</span>
                {offer.status === "ending_soon" && (
                  <span className={styles.endingBadge}>Ending Soon</span>
                )}
                {offer.valid_until ? (
                  <span className={styles.checkBadge}>
                    Until {formatShortDate(offer.valid_until, offer.bank_name)}
                  </span>
                ) : (
                  <span className={styles.checkBadge}>Check Official Dates</span>
                )}
              </div>
              <h3>{offer.card_name}</h3>
              <p className={styles.offerReward}>{offer.reward_summary}</p>
              {offer.spend_requirement && (
                <p className={styles.disclaimer}>
                  <strong>Spend Requirement:</strong> {offer.spend_requirement}
                  {offer.spend_window_days ? ` (within ${offer.spend_window_days} days)` : ""}
                </p>
              )}
              {offer.eligibility_note && (
                <p className={styles.disclaimer}>
                  <strong>Eligibility:</strong> {offer.eligibility_note}
                </p>
              )}
              <div className={styles.cardActions} style={{ marginTop: "auto" }}>
                {offer.flagship_slug ? (
                  <>
                    <Link className={styles.primaryAction} href={`/promos/${offer.flagship_slug}`}>
                      <span>Full Mechanics &amp; Eligibility Guide</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <div className={styles.cardActionRow}>
                      <PromoOutboundLink
                        className={styles.secondaryAction}
                        href={offer.apply_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        bank={offer.bank_name}
                        category={offer.offer_type}
                        promoTitle={offer.card_name}
                        placement="acquisition_card"
                        isAffiliate
                      >
                        <span>Official {offer.bank_name} Offer Page</span>
                        <ExternalLink size={14} aria-hidden="true" />
                      </PromoOutboundLink>
                      <CopyShareButton
                        path={offer.share_path ?? `/promos/${offer.flagship_slug}`}
                        promoTitle={`${offer.bank_name} ${offer.card_name}`}
                        bank={offer.bank_name}
                        placement="acquisition_card"
                        className={styles.cardShareBtn}
                        copiedClassName={styles.shareBtnCopied}
                        iconSize={14}
                      />
                    </div>
                  </>
                ) : (
                  <div className={styles.cardActionRow}>
                    <PromoOutboundLink
                      className={styles.primaryAction}
                      href={offer.apply_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      bank={offer.bank_name}
                      category={offer.offer_type}
                      promoTitle={offer.card_name}
                      placement="acquisition_card"
                      isAffiliate
                    >
                      <span>View Official {offer.bank_name} Offer</span>
                      <ExternalLink size={15} aria-hidden="true" />
                    </PromoOutboundLink>
                    <CopyShareButton
                      path={offer.share_path ?? offer.apply_url}
                      promoTitle={`${offer.bank_name} ${offer.card_name}`}
                      bank={offer.bank_name}
                      placement="acquisition_card"
                      className={styles.cardShareBtn}
                      copiedClassName={styles.shareBtnCopied}
                      iconSize={14}
                    />
                  </div>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
