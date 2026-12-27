import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { LOUNGE_CARD_ENTRIES } from "../../data/acquisition-offers";
import { LOUNGE_TERMS, NAFFL_TERMS, SEE_BANK_TERMS } from "../../data/comparison-terms";
import { formatPromoDate } from "../../lib/bank-promos";
import { buildDining50ComparisonRows } from "../../lib/dining-comparison";
import type { Promo } from "../../lib/schema";
import PromoOutboundLink from "../PromoOutboundLink";
import styles from "./hub.module.css";

type HubComparisonTableProps = {
  kind: "naffl" | "lounge" | "dining-50";
  promos: Promo[];
};

type ComparisonRow = {
  id: string;
  bankName: string;
  cards: string;
  col2: string;
  col3: string;
  deadline: string;
  internalHref?: string | null;
  url: string;
  trackTitle: string;
};

function stripLeadingBankName(title: string, bankName: string): string {
  const escaped = bankName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stripped = title.replace(new RegExp(`^${escaped}\\s+`, "i"), "").trim();
  return stripped || title;
}

export default function HubComparisonTable({ kind, promos }: HubComparisonTableProps) {
  const isNaffl = kind === "naffl";
  const isDining50 = kind === "dining-50";
  const headingId = isNaffl
    ? "compare-naffl-heading"
    : isDining50
      ? "compare-dining-50-heading"
      : "compare-lounge-heading";
  const heading = isNaffl
    ? "Compare active NAFFL promos"
    : isDining50
      ? "Quick summary: top active 50% off dining promos"
      : "Compare free airport lounge credit cards & promos";
  const subtitle = isNaffl
    ? "Built from the active promos listed below. Terms checked against official bank pages; confirm details with the bank before applying."
    : isDining50
      ? "Snapshot of current 50% off restaurant and hotel buffet promos across major Philippine banks. Filter the full list below by bank and confirm reservation or blackout-date rules before dining."
      : "Active bank lounge promos plus major Philippine credit cards with complimentary NAIA and international lounge access. Confirm current visit limits and guest fees with the bank before flying.";
  const caption = isNaffl
    ? "Comparison of active No Annual Fee for Life credit card promos in the Philippines"
    : isDining50
      ? "Quick summary comparison of active 50% off credit card dining and hotel buffet promos in the Philippines"
      : "Comparison of free airport lounge credit cards and active lounge promos in the Philippines";
  const category = isNaffl ? "naffl" : isDining50 ? "50-off-dining" : "airport-lounge";
  const col1Label = isDining50 ? "Bank & offer" : "Bank & card";
  const col2Label = isNaffl ? "Minimum spend" : isDining50 ? "Eligible cards" : "Lounges";
  const col3Label = isNaffl ? "Who's eligible" : isDining50 ? "Min. spend & key terms" : "Visits & guest rules";
  const col4Label = isNaffl ? "Deadline" : isDining50 ? "Valid until" : "Status / deadline";
  const col5Label = isDining50 ? "Details" : "Official link";

  let rows: ComparisonRow[];

  if (isNaffl) {
    rows = promos.map((promo) => {
      const terms = NAFFL_TERMS[promo.id];
      return {
        id: promo.id,
        bankName: promo.bank_name,
        cards: terms?.cards || stripLeadingBankName(promo.title, promo.bank_name),
        col2: terms?.minSpend || SEE_BANK_TERMS,
        col3: terms?.eligibility || SEE_BANK_TERMS,
        deadline: terms?.deadlineOverride || formatPromoDate(promo.valid_until, promo.bank_name),
        url: promo.external_url?.trim() ?? "",
        trackTitle: promo.title,
      };
    });
  } else if (isDining50) {
    rows = buildDining50ComparisonRows(promos, 8).map((row) => ({
      id: row.id,
      bankName: row.bankName,
      cards: row.offerTitle,
      col2: row.eligibleCards,
      col3: row.keyTerms,
      deadline: row.deadline,
      internalHref: row.internalHref,
      url: row.externalUrl,
      trackTitle: row.trackTitle,
    }));
  } else {
    const supersededIds = new Set<string>();
    const promoRows: ComparisonRow[] = [];

    for (const promo of promos) {
      const terms = LOUNGE_TERMS[promo.id];
      if (terms?.excludeFromTable) continue;
      if (terms?.replacesLoungeEntryId) {
        supersededIds.add(terms.replacesLoungeEntryId);
      }
      const formattedDate = formatPromoDate(promo.valid_until, promo.bank_name);
      promoRows.push({
        id: promo.id,
        bankName: promo.bank_name,
        cards: terms?.cards || stripLeadingBankName(promo.title, promo.bank_name),
        col2: terms?.lounges || SEE_BANK_TERMS,
        col3: terms?.perk || SEE_BANK_TERMS,
        deadline: promo.valid_until ? `Promo until ${formattedDate}` : formattedDate,
        url: promo.external_url?.trim() ?? "",
        trackTitle: promo.title,
      });
    }

    const evergreenRows: ComparisonRow[] = LOUNGE_CARD_ENTRIES.filter(
      (entry) => !supersededIds.has(entry.id),
    ).map((entry) => ({
      id: entry.id,
      bankName: entry.bank_name,
      cards: stripLeadingBankName(entry.card_name, entry.bank_name),
      col2: entry.lounges,
      col3: `${entry.access_allowance}. ${entry.guest_policy}`,
      deadline: "Ongoing card perk",
      url: entry.official_url.trim(),
      trackTitle: entry.card_name,
    }));

    rows = [...promoRows, ...evergreenRows];
  }

  if (rows.length === 0) return null;

  const hasFallback = rows.some(
    (row) =>
      row.cards === SEE_BANK_TERMS ||
      row.col2 === SEE_BANK_TERMS ||
      row.col3 === SEE_BANK_TERMS,
  );

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <div className={styles.sectionHeader}>
        <div>
          <h2 id={headingId}>{heading}</h2>
          <p className={styles.sectionSub}>{subtitle}</p>
        </div>
      </div>

      {/* Desktop table (> 720px) */}
      <div className={`${styles.summaryTableWrap} ${styles.comparisonDesktop}`}>
        <div className={styles.tableScroll}>
          <table className={styles.summaryTable}>
            <caption className={styles.srOnly}>{caption}</caption>
            <thead>
              <tr>
                <th scope="col">{col1Label}</th>
                <th scope="col">{col2Label}</th>
                <th scope="col">{col3Label}</th>
                <th scope="col">{col4Label}</th>
                <th scope="col">{col5Label}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ id, bankName, cards, col2, col3, deadline, internalHref, url, trackTitle }) => (
                <tr key={id}>
                  <td>
                    <span className={styles.tableBankTag}>{bankName}</span>
                    <span>{cards}</span>
                  </td>
                  <td>{col2}</td>
                  <td>{col3}</td>
                  <td className={styles.comparisonDeadlineCell}>{deadline}</td>
                  <td className={styles.comparisonLinkCell}>
                    {internalHref ? (
                      <Link className={styles.comparisonLink} href={internalHref}>
                        <span>Full mechanics</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    ) : url ? (
                      <PromoOutboundLink
                        className={styles.comparisonLink}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        bank={bankName}
                        category={category}
                        promoTitle={trackTitle}
                        placement="comparison_table"
                        isAffiliate={kind === "naffl"}
                      >
                        <span>Official terms</span>
                        <ExternalLink size={14} aria-hidden="true" />
                      </PromoOutboundLink>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile stacked cards (<= 720px) */}
      <div className={styles.comparisonMobile}>
        {rows.map(({ id, bankName, cards, col2, col3, deadline, internalHref, url, trackTitle }) => (
          <article className={styles.comparisonCard} key={`card-${id}`}>
            <div className={styles.comparisonCardHeader}>
              <span className={styles.comparisonCardFieldLabel}>{col1Label}</span>
              <div className={styles.comparisonCardBankRow}>
                <span className={styles.tableBankTag}>{bankName}</span>
                <span className={styles.comparisonCardTitle}>{cards}</span>
              </div>
            </div>
            <dl className={styles.comparisonCardList}>
              <div className={styles.comparisonCardRow}>
                <dt>{col2Label}</dt>
                <dd>{col2}</dd>
              </div>
              <div className={styles.comparisonCardRow}>
                <dt>{col3Label}</dt>
                <dd>{col3}</dd>
              </div>
              <div className={styles.comparisonCardRow}>
                <dt>{col4Label}</dt>
                <dd>{deadline}</dd>
              </div>
              {(internalHref || url) && (
                <div className={styles.comparisonCardRow}>
                  <dt>{col5Label}</dt>
                  <dd>
                    {internalHref ? (
                      <Link className={styles.comparisonLink} href={internalHref}>
                        <span>Full mechanics</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    ) : (
                      <PromoOutboundLink
                        className={styles.comparisonLink}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        bank={bankName}
                        category={category}
                        promoTitle={trackTitle}
                        placement="comparison_table"
                        isAffiliate={kind === "naffl"}
                      >
                        <span>Official terms</span>
                        <ExternalLink size={14} aria-hidden="true" />
                      </PromoOutboundLink>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          </article>
        ))}
      </div>

      {hasFallback && (
        <p className={styles.comparisonNote}>
          &ldquo;{SEE_BANK_TERMS}&rdquo; means we couldn&apos;t confirm that detail from the
          bank&apos;s official page.
        </p>
      )}
    </section>
  );
}
