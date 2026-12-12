"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { AcquisitionOffer } from "../../lib/schema";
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

      {/* Above-the-Fold Quick Summary Table */}
      <div className={styles.summaryTableWrap}>
        <div className={styles.summaryTableTitle}>
          <span>Quick Summary — Active Offers ({filteredOffers.length})</span>
          <span>Fast mobile scan</span>
        </div>
        <div className={styles.tableScroll}>
          <table className={styles.summaryTable}>
            <thead>
              <tr>
                <th scope="col">Bank &amp; Card</th>
                <th scope="col">Offer / Reward</th>
                <th scope="col">Spend Requirement</th>
                <th scope="col">Valid Until</th>
              </tr>
            </thead>
            <tbody>
              {filteredOffers.slice(0, 6).map((offer) => (
                <tr key={`acq-summary-${offer.id}`}>
                  <td>
                    <span className={styles.tableBankTag}>{offer.bank_name}</span>
                    {offer.flagship_slug ? (
                      <Link className={styles.tableOfferLink} href={`/promos/${offer.flagship_slug}`}>
                        {offer.card_name}
                      </Link>
                    ) : (
                      <a
                        className={styles.tableOfferLink}
                        href={offer.apply_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {offer.card_name}
                      </a>
                    )}
                  </td>
                  <td>{offer.reward_summary}</td>
                  <td>{offer.spend_requirement}</td>
                  <td>{formatShortDate(offer.valid_until, offer.bank_name)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
              <p className={styles.disclaimer}>
                <strong>Spend Requirement:</strong> {offer.spend_requirement}
                {offer.spend_window_days ? ` (typically within ${offer.spend_window_days} days)` : ""}
              </p>
              <p className={styles.disclaimer}>
                <strong>Eligibility:</strong> {offer.eligibility_note}
              </p>
              <div className={styles.cardActions} style={{ marginTop: "auto" }}>
                {offer.flagship_slug ? (
                  <>
                    <Link className={styles.primaryAction} href={`/promos/${offer.flagship_slug}`}>
                      <span>Full Mechanics &amp; Eligibility Guide</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <a
                      className={styles.secondaryAction}
                      href={offer.apply_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Official {offer.bank_name} Offer Page</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </>
                ) : (
                  <a
                    className={styles.primaryAction}
                    href={offer.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>View Official {offer.bank_name} Offer</span>
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
