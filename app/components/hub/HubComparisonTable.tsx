import { ExternalLink } from "lucide-react";
import { LOUNGE_TERMS, NAFFL_TERMS, SEE_BANK_TERMS } from "../../data/comparison-terms";
import { formatPromoDate } from "../../lib/bank-promos";
import type { Promo } from "../../lib/schema";
import PromoOutboundLink from "../PromoOutboundLink";
import styles from "./hub.module.css";

type HubComparisonTableProps = {
  kind: "naffl" | "lounge";
  promos: Promo[];
};

type ComparisonRow = {
  promo: Promo;
  cards: string;
  col2: string;
  col3: string;
  deadline: string;
  hasLink: boolean;
};

export default function HubComparisonTable({ kind, promos }: HubComparisonTableProps) {
  if (promos.length === 0) return null;

  const isNaffl = kind === "naffl";
  const headingId = isNaffl ? "compare-naffl-heading" : "compare-lounge-heading";
  const heading = isNaffl
    ? "Compare active NAFFL promos"
    : "Compare active airport lounge promos";
  const caption = isNaffl
    ? "Comparison of active No Annual Fee for Life credit card promos in the Philippines"
    : "Comparison of active airport lounge credit card promos in the Philippines";
  const category = isNaffl ? "naffl" : "airport-lounge";
  const col2Label = isNaffl ? "Minimum spend" : "Lounges";
  const col3Label = isNaffl ? "Who's eligible" : "Visits / perk";

  const rows: ComparisonRow[] = promos.map((promo) => {
    const deadline = formatPromoDate(promo.valid_until, promo.bank_name);
    const hasLink = Boolean(promo.external_url?.trim());

    if (isNaffl) {
      const terms = NAFFL_TERMS[promo.id];
      return {
        promo,
        cards: terms?.cards || promo.title,
        col2: terms?.minSpend || SEE_BANK_TERMS,
        col3: terms?.eligibility || SEE_BANK_TERMS,
        deadline,
        hasLink,
      };
    }

    const terms = LOUNGE_TERMS[promo.id];
    return {
      promo,
      cards: terms?.cards || promo.title,
      col2: terms?.lounges || SEE_BANK_TERMS,
      col3: terms?.perk || SEE_BANK_TERMS,
      deadline,
      hasLink,
    };
  });

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <div className={styles.sectionHeader}>
        <div>
          <h2 id={headingId}>{heading}</h2>
          <p className={styles.sectionSub}>
            Built from the active promos listed below. Terms checked against official bank pages;
            confirm details with the bank before applying.
          </p>
        </div>
      </div>

      {/* Desktop table (> 720px) */}
      <div className={`${styles.summaryTableWrap} ${styles.comparisonDesktop}`}>
        <div className={styles.tableScroll}>
          <table className={styles.summaryTable}>
            <caption className={styles.srOnly}>{caption}</caption>
            <thead>
              <tr>
                <th scope="col">Bank &amp; card</th>
                <th scope="col">{col2Label}</th>
                <th scope="col">{col3Label}</th>
                <th scope="col">Deadline</th>
                <th scope="col">Official link</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ promo, cards, col2, col3, deadline, hasLink }) => (
                <tr key={promo.id}>
                  <td>
                    <span className={styles.tableBankTag}>{promo.bank_name}</span>
                    <span>{cards}</span>
                  </td>
                  <td>{col2}</td>
                  <td>{col3}</td>
                  <td className={styles.comparisonDeadlineCell}>{deadline}</td>
                  <td className={styles.comparisonLinkCell}>
                    {hasLink ? (
                      <PromoOutboundLink
                        className={styles.comparisonLink}
                        href={promo.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        bank={promo.bank_name}
                        category={category}
                        promoTitle={promo.title}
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
        {rows.map(({ promo, cards, col2, col3, deadline, hasLink }) => (
          <article className={styles.comparisonCard} key={`card-${promo.id}`}>
            <div className={styles.comparisonCardHeader}>
              <span className={styles.comparisonCardFieldLabel}>Bank &amp; card</span>
              <div className={styles.comparisonCardBankRow}>
                <span className={styles.tableBankTag}>{promo.bank_name}</span>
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
                <dt>Deadline</dt>
                <dd>{deadline}</dd>
              </div>
              {hasLink && (
                <div className={styles.comparisonCardRow}>
                  <dt>Official link</dt>
                  <dd>
                    <PromoOutboundLink
                      className={styles.comparisonLink}
                      href={promo.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      bank={promo.bank_name}
                      category={category}
                      promoTitle={promo.title}
                    >
                      <span>Official terms</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </PromoOutboundLink>
                  </dd>
                </div>
              )}
            </dl>
          </article>
        ))}
      </div>

      <p className={styles.comparisonNote}>
        &ldquo;{SEE_BANK_TERMS}&rdquo; means we couldn&apos;t confirm that detail from the
        bank&apos;s official page.
      </p>
    </section>
  );
}
