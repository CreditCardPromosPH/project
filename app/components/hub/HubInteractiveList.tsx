"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, ClipboardCheck, CreditCard, ExternalLink, Tag } from "lucide-react";
import type { Bank, Promo, PromoCategoryTag } from "../../lib/schema";
import { trackPromoOutboundClick } from "../../lib/analytics";
import { promoSharePath } from "../../lib/promo-share";
import CopyShareButton from "../CopyShareButton";
import PromoImage from "../bank-guide/PromoImage";
import styles from "./hub.module.css";

function trackHubOutboundClick(promo: Promo) {
  trackPromoOutboundClick({
    bank: promo.bank_name,
    category: promo.category_tags[0] ?? "",
    promo_title: promo.title,
    source_page: window.location.pathname,
    destination_url: promo.external_url,
    placement: "hub_card",
  });
}

type SortMode = "featured" | "ending_soon" | "newest";

type FilterChipOption = {
  value: PromoCategoryTag;
  label: string;
};

const CATEGORY_CHIPS: FilterChipOption[] = [
  { value: "50-off-dining", label: "50% Off Dining" },
  { value: "dining", label: "Dining" },
  { value: "cashback", label: "Cashback" },
  { value: "installment", label: "Installment" },
  { value: "travel", label: "Travel" },
  { value: "shopping", label: "Shopping" },
  { value: "naffl", label: "NAFFL" },
  { value: "welcome-gift", label: "Welcome Gift" },
];

const INITIAL_PAGE_SIZE = 24;

function formatShortDate(value: string | null, bank: string) {
  if (!value) return `Confirm with ${bank}`;
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return `Confirm with ${bank}`;
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function sortClientPromos(promos: Promo[], sortBy: SortMode): Promo[] {
  return [...promos].sort((a, b) => {
    if (sortBy === "featured") {
      return (
        Number(b.is_featured) - Number(a.is_featured) ||
        Number(b.has_detail_page) - Number(a.has_detail_page) ||
        Number(b.is_date_confirmed) - Number(a.is_date_confirmed) ||
        Number(Boolean(b.discount_headline)) - Number(Boolean(a.discount_headline)) ||
        (b.date_added ?? "").localeCompare(a.date_added ?? "") ||
        (a.valid_until ?? "9999-12-31").localeCompare(b.valid_until ?? "9999-12-31")
      );
    }
    if (sortBy === "ending_soon") {
      return (
        (a.valid_until ?? "9999-12-31").localeCompare(b.valid_until ?? "9999-12-31") ||
        Number(b.is_featured) - Number(a.is_featured)
      );
    }
    return (
      (b.date_added ?? "").localeCompare(a.date_added ?? "") ||
      (a.valid_until ?? "9999-12-31").localeCompare(b.valid_until ?? "9999-12-31")
    );
  });
}

function AcquisitionCtaBlock({ cta }: { cta: { title: string; description: string; label: string; url: string; external?: boolean } }) {
  return (
    <aside className={styles.ctaBanner} aria-label="Credit card acquisition offer">
      <div className={styles.ctaBannerCopy}>
        <h3>{cta.title}</h3>
        <p>{cta.description}</p>
      </div>
      {cta.external ? (
        <a
          className={styles.ctaBannerButton}
          href={cta.url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() =>
            trackPromoOutboundClick({
              bank: cta.label,
              category: "acquisition_cta",
              promo_title: cta.title,
              source_page: window.location.pathname,
              destination_url: cta.url,
              placement: "cta_banner",
              is_affiliate: true,
            })
          }
        >
          {cta.label} <ExternalLink size={15} aria-hidden="true" />
        </a>
      ) : (
        <Link className={styles.ctaBannerButton} href={cta.url}>
          {cta.label} <ArrowRight size={15} aria-hidden="true" />
        </Link>
      )}
    </aside>
  );
}

export default function HubInteractiveList({
  promos,
  bankColors,
  showBankFilter,
  showCategoryFilter,
  monthYear,
  hubShortTitle,
  emptyStateNote,
  cta,
  fallbackLinks,
}: {
  promos: Promo[];
  bankColors: Record<string, string>;
  showBankFilter: boolean;
  showCategoryFilter: boolean;
  monthYear: string;
  hubShortTitle: string;
  emptyStateNote?: string;
  cta: {
    title: string;
    description: string;
    label: string;
    url: string;
    external?: boolean;
  };
  fallbackLinks: Array<{ label: string; href: string }>;
}) {
  const [selectedCategory, setSelectedCategory] = useState<PromoCategoryTag | "all">("all");
  const [selectedBank, setSelectedBank] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortMode>("featured");
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_PAGE_SIZE);

  const availableCategoryChips = useMemo(() => {
    if (!showCategoryFilter) return [];
    const present = new Set(promos.flatMap((p) => p.category_tags));
    return CATEGORY_CHIPS.filter((chip) => present.has(chip.value));
  }, [promos, showCategoryFilter]);

  const availableBanks = useMemo(() => {
    if (!showBankFilter) return [];
    const counts = new Map<string, { id: string; name: string; count: number }>();
    for (const p of promos) {
      const existing = counts.get(p.bank_id);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(p.bank_id, { id: p.bank_id, name: p.bank_name, count: 1 });
      }
    }
    return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [promos, showBankFilter]);

  const filteredPromos = useMemo(() => {
    const filtered = promos.filter((p) => {
      const matchesCat =
        selectedCategory === "all" || p.category_tags.includes(selectedCategory);
      const matchesBank = selectedBank === "all" || p.bank_id === selectedBank;
      return matchesCat && matchesBank;
    });
    return sortClientPromos(filtered, sortBy);
  }, [promos, selectedCategory, selectedBank, sortBy]);

  const displayedPromos = filteredPromos.slice(0, visibleCount);
  const hasMore = displayedPromos.length < filteredPromos.length;

  if (promos.length === 0) {
    return (
      <section className={styles.section} aria-label="Promo status">
        <div className={styles.emptyState}>
          <h3>Updated {monthYear} — Checking for new offers</h3>
          <p>
            {emptyStateNote ??
              `No active ${hubShortTitle} listings are currently in our latest bank dataset. We keep this hub updated as official bank campaigns refresh.`}
          </p>
          <div className={styles.crossLinkGrid}>
            {fallbackLinks.slice(0, 6).map((link) => (
              <Link className={styles.crossLinkPill} href={link.href} key={link.href}>
                {link.label} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-label="Active promos">
      {/* Interactive Filter & Sort Bar */}
      <div className={styles.filterToolbar}>
        {showCategoryFilter && availableCategoryChips.length > 0 && (
          <div className={styles.filterRow} role="group" aria-label="Filter by category">
            <span className={styles.filterLabel}>Category:</span>
            <button
              type="button"
              className={`${styles.chip} ${selectedCategory === "all" ? styles.chipActive : ""}`}
              onClick={() => {
                setSelectedCategory("all");
                setVisibleCount(INITIAL_PAGE_SIZE);
              }}
            >
              All ({promos.length})
            </button>
            {availableCategoryChips.map((chip) => (
              <button
                type="button"
                key={chip.value}
                className={`${styles.chip} ${selectedCategory === chip.value ? styles.chipActive : ""}`}
                onClick={() => {
                  setSelectedCategory(chip.value);
                  setVisibleCount(INITIAL_PAGE_SIZE);
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        {showBankFilter && availableBanks.length > 1 && (
          <div className={styles.filterRow} role="group" aria-label="Filter by bank">
            <span className={styles.filterLabel}>Bank:</span>
            <button
              type="button"
              className={`${styles.chip} ${selectedBank === "all" ? styles.chipActive : ""}`}
              onClick={() => {
                setSelectedBank("all");
                setVisibleCount(INITIAL_PAGE_SIZE);
              }}
            >
              All Banks ({promos.length})
            </button>
            {availableBanks.map((bank) => (
              <button
                type="button"
                key={bank.id}
                className={`${styles.chip} ${selectedBank === bank.id ? styles.chipActive : ""}`}
                onClick={() => {
                  setSelectedBank(bank.id);
                  setVisibleCount(INITIAL_PAGE_SIZE);
                }}
              >
                {bank.name} ({bank.count})
              </button>
            ))}
          </div>
        )}

        <div className={styles.toolbarFooter}>
          <p className={styles.resultCount}>
            Showing <strong>{displayedPromos.length}</strong> of{" "}
            <strong>{filteredPromos.length.toLocaleString()}</strong> active promos
          </p>
          <div className={styles.sortGroup} role="group" aria-label="Sort promos">
            <span className={styles.filterLabel}>Sort:</span>
            {(
              [
                { value: "featured", label: "Featured" },
                { value: "ending_soon", label: "Ending Soon" },
                { value: "newest", label: "Newest" },
              ] as const
            ).map((option) => (
              <button
                type="button"
                key={option.value}
                className={`${styles.sortButton} ${sortBy === option.value ? styles.sortButtonActive : ""}`}
                onClick={() => setSortBy(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scannable Promo Cards with Hybrid Link Behavior + Contextual Mid-Page CTA */}
      {displayedPromos.length === 0 ? (
        <div className={styles.emptyState}>
          <h3>No promos match that filter</h3>
          <p>Reset your bank or category selection to view all active {hubShortTitle} listings.</p>
          <button
            type="button"
            className={styles.loadMoreButton}
            onClick={() => {
              setSelectedCategory("all");
              setSelectedBank("all");
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className={styles.promoGrid}>
          {displayedPromos.map((promo, index) => (
            <div key={promo.id} style={{ display: "contents" }}>
              <article
                className={`${styles.promoCard} ${promo.has_detail_page ? styles.promoCardFlagship : ""}`}
              >
                <div className={styles.promoMedia}>
                  <PromoImage
                    src={promo.image_url}
                    alt={`${promo.bank_name} credit card promo: ${promo.title}`}
                    bank={promo.bank_name}
                  />
                </div>
                <div className={styles.cardHeaderBand}>
                  <span className={styles.bankPill}>
                    <span
                      className={styles.bankDot}
                      style={{ backgroundColor: bankColors[promo.bank_id] ?? "#2457d6" }}
                      aria-hidden="true"
                    />
                    {promo.bank_name}
                  </span>
                  <div className={styles.badgeCluster}>
                    {promo.discount_headline && (
                      <span className={styles.discountBadge}>{promo.discount_headline}</span>
                    )}
                    {promo.registration_signal && (
                      <span
                        className={
                          promo.registration_signal.kind === "promo_code"
                            ? styles.promoCodeBadge
                            : styles.registrationBadge
                        }
                        title={promo.registration_signal.note}
                      >
                        <ClipboardCheck size={12} aria-hidden="true" />
                        {promo.registration_signal.label}
                      </span>
                    )}
                    {promo.status === "ending_soon" && (
                      <span className={styles.endingBadge}>
                        {promo.days_remaining === 0
                          ? "Ends Today"
                          : `Ends in ${promo.days_remaining}d`}
                      </span>
                    )}
                    {!promo.is_date_confirmed && (
                      <span className={styles.checkBadge}>Check Dates</span>
                    )}
                  </div>
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{promo.title}</h3>

                  <ul className={styles.mechanicsList}>
                    {promo.mechanics_summary.slice(0, 3).map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>

                  <div className={styles.metaGrid}>
                    <div className={styles.metaRow}>
                      <CreditCard size={15} aria-hidden="true" />
                      <span>
                        <strong>Cards:</strong> {promo.eligible_cards.slice(0, 3).join(", ")}
                        {promo.eligible_cards.length > 3 ? ` +${promo.eligible_cards.length - 3} more` : ""}
                      </span>
                    </div>

                    {(promo.min_spend || promo.max_discount) && (
                      <div className={styles.metaRow}>
                        <Tag size={15} aria-hidden="true" />
                        <span>
                          {promo.min_spend && (
                            <>
                              <strong>Min. Spend:</strong> {promo.min_spend}
                            </>
                          )}
                          {promo.min_spend && promo.max_discount ? " · " : ""}
                          {promo.max_discount && (
                            <>
                              <strong>Max Cap:</strong> {promo.max_discount}
                            </>
                          )}
                        </span>
                      </div>
                    )}

                    <div className={styles.metaRow}>
                      <CalendarDays size={15} aria-hidden="true" />
                      <span>
                        <strong>Valid:</strong>{" "}
                        {promo.is_date_confirmed && promo.valid_until
                          ? `Until ${formatShortDate(promo.valid_until, promo.bank_name)}`
                          : `Confirm dates with ${promo.bank_name}`}
                        {promo.valid_days ? ` (${promo.valid_days})` : ""}
                      </span>
                    </div>
                  </div>

                  <div className={styles.cardActions}>
                    {promo.has_detail_page && promo.slug ? (
                      <>
                        <Link className={styles.primaryAction} href={`/promos/${promo.slug}`}>
                          <span>Full Mechanics &amp; Spend Tiers</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                        <div className={styles.cardActionRow}>
                          {promo.external_url && (
                            <a
                              className={styles.secondaryAction}
                              href={promo.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => trackHubOutboundClick(promo)}
                            >
                              <span>Official {promo.bank_name} Link</span>
                              <ExternalLink size={14} aria-hidden="true" />
                            </a>
                          )}
                          <CopyShareButton
                            path={promoSharePath({
                              id: promo.id,
                              slug: promo.slug,
                              hasDetailPage: promo.has_detail_page,
                            })}
                            promoTitle={`${promo.bank_name} ${promo.title}`}
                            bank={promo.bank_name}
                            placement="hub_card"
                            className={styles.cardShareBtn}
                            copiedClassName={styles.shareBtnCopied}
                            iconSize={14}
                          />
                        </div>
                      </>
                    ) : promo.external_url ? (
                      <div className={styles.cardActionRow}>
                        <a
                          className={styles.primaryAction}
                          href={promo.external_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackHubOutboundClick(promo)}
                        >
                          <span>View Official Promo / Register</span>
                          <ExternalLink size={15} aria-hidden="true" />
                        </a>
                        <CopyShareButton
                          path={promoSharePath({
                            id: promo.id,
                            slug: promo.slug,
                            hasDetailPage: promo.has_detail_page,
                          })}
                          promoTitle={`${promo.bank_name} ${promo.title}`}
                          bank={promo.bank_name}
                          placement="hub_card"
                          className={styles.cardShareBtn}
                          copiedClassName={styles.shareBtnCopied}
                          iconSize={14}
                        />
                      </div>
                    ) : (
                      <div className={styles.cardActionRow}>
                        <span className={styles.disclaimer}>Official bank link unavailable</span>
                        <CopyShareButton
                          path={promoSharePath({
                            id: promo.id,
                            slug: promo.slug,
                            hasDetailPage: promo.has_detail_page,
                          })}
                          promoTitle={`${promo.bank_name} ${promo.title}`}
                          bank={promo.bank_name}
                          placement="hub_card"
                          className={styles.cardShareBtn}
                          copiedClassName={styles.shareBtnCopied}
                          iconSize={14}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </article>

              {/* Contextual Mid-Page Acquisition CTA after 3rd card when there are enough remaining cards */}
              {index === 2 && displayedPromos.length >= 6 && <AcquisitionCtaBlock cta={cta} />}
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div className={styles.loadMoreWrap}>
          <button
            type="button"
            className={styles.loadMoreButton}
            onClick={() => setVisibleCount((count) => count + 24)}
          >
            Load more promos ({filteredPromos.length - displayedPromos.length} remaining)
          </button>
        </div>
      )}

      {/* Bottom Acquisition CTA Block */}
      <div style={{ marginTop: 24 }}>
        <AcquisitionCtaBlock cta={cta} />
      </div>
    </section>
  );
}

export type BankMapProp = Record<string, Bank>;
