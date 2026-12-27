import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronRight, CreditCard, ExternalLink, Tag } from "lucide-react";
import { getBankById } from "../../data/banks";
import { getMerchantById } from "../../data/merchants";
import { formatPromoDate, manilaDate } from "../../lib/bank-promos";
import { promoSharePath } from "../../lib/promo-share";
import { getAllNormalizedPromos, sortPromos } from "../../lib/promos-engine";
import type { Promo } from "../../lib/schema";
import CopyShareButton from "../CopyShareButton";
import BankLogoBadge from "./BankLogoBadge";
import PromoOutboundLink from "../PromoOutboundLink";
import PromoImage from "../bank-guide/PromoImage";
import styles from "./hub.module.css";

const SITE_URL = "https://www.creditcardpromos.ph";

export default function FlagshipPromoView({ promo }: { promo: Promo }) {
  const today = manilaDate();
  const bank = getBankById(promo.bank_id);
  const allPromos = getAllNormalizedPromos(today);

  const activeBankAlternatives = sortPromos(
    allPromos.filter(
      (item) =>
        item.bank_id === promo.bank_id &&
        item.status !== "expired" &&
        item.id !== promo.id,
    ),
    "featured",
  ).slice(0, 3);

  const merchantHubs = promo.merchant_ids
    .map((id) => getMerchantById(id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const pageUrl = `${SITE_URL}/promos/${promo.slug}`;
  const isExpired = promo.status === "expired";

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        ...(bank
          ? [{ "@type": "ListItem", position: 2, name: `${bank.name} Promos`, item: `${SITE_URL}${bank.hub_path}` }]
          : []),
        {
          "@type": "ListItem",
          position: bank ? 3 : 2,
          name: promo.title,
          item: pageUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: `${promo.bank_name} ${promo.title}`,
      url: pageUrl,
      dateModified: promo.last_verified_at,
      inLanguage: "en-PH",
      publisher: { "@type": "Organization", name: "CreditCardPromos.ph", url: SITE_URL },
    },
  ];

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <header className={`site-header ${styles.header}`}>
        <div className={`site-header-inner ${styles.headerInner}`}>
          <Link className="brand" href="/" aria-label="Credit Card Promos home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="brand-logo" src="/logo.svg" alt="" width="720" height="180" />
          </Link>
          <nav className={styles.headerNav} aria-label="Primary navigation">
            <Link href="/">All Promos</Link>
            {bank && <Link href={bank.hub_path}>{bank.name} Promos</Link>}
            <Link href="/no-annual-fee-for-life-credit-cards-ph">NAFFL</Link>
            <Link href="/guides">Guides</Link>
          </nav>
        </div>
      </header>

      <main className={styles.content}>
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          {bank && (
            <>
              <ChevronRight size={14} aria-hidden="true" />
              <Link href={bank.hub_path}>{bank.name} Promos</Link>
            </>
          )}
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{promo.title}</span>
        </nav>

        {/* Zero-404 Expired Fallback Banner + 3 Active Bank Promos Above the Fold */}
        {isExpired && (
          <>
            <div className={styles.expiredHeroBanner} role="status">
              <strong>
                Promo Ended
                {promo.valid_until
                  ? ` on ${formatPromoDate(promo.valid_until, promo.bank_name)}`
                  : ""}
              </strong>
              <span>
                This {promo.bank_name} campaign has ended. Check active {promo.bank_name} promos below or visit the{" "}
                {bank ? (
                  <Link href={bank.hub_path} style={{ textDecoration: "underline", fontWeight: 700 }}>
                    {bank.name} Credit Card Promos Hub
                  </Link>
                ) : (
                  "main directory"
                )}
                .
              </span>
            </div>

            {activeBankAlternatives.length > 0 && (
              <section className={styles.section} aria-labelledby="active-alternatives-heading">
                <div className={styles.sectionHeader}>
                  <h2 id="active-alternatives-heading">
                    3 Active {promo.bank_name} Promos Right Now
                  </h2>
                </div>
                <div className={styles.promoGrid}>
                  {activeBankAlternatives.map((alt) => (
                    <article className={styles.promoCard} key={alt.id}>
                      <div className={styles.promoMedia}>
                        <PromoImage
                          src={alt.image_url}
                          alt={`${alt.bank_name} credit card promo: ${alt.title}`}
                          bank={alt.bank_name}
                        />
                      </div>
                      <div className={styles.cardHeaderBand}>
                        <span className={styles.bankPill}>{alt.bank_name}</span>
                        {alt.discount_headline && (
                          <span className={styles.discountBadge}>{alt.discount_headline}</span>
                        )}
                      </div>
                      <div className={styles.cardBody}>
                        <h3 className={styles.cardTitle}>{alt.title}</h3>
                        <p className={styles.disclaimer}>{alt.mechanics_summary[0]}</p>
                        <div className={styles.cardActions}>
                          <div className={styles.cardActionRow}>
                            {alt.has_detail_page && alt.slug ? (
                              <Link className={styles.primaryAction} href={`/promos/${alt.slug}`}>
                                <span>Full Mechanics</span>
                                <ArrowRight size={15} aria-hidden="true" />
                              </Link>
                            ) : (
                              <PromoOutboundLink
                                className={styles.primaryAction}
                                href={alt.external_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                bank={alt.bank_name}
                                category={alt.category_tags[0] ?? ""}
                                promoTitle={alt.title}
                              >
                                <span>View Official Promo</span>
                                <ExternalLink size={15} aria-hidden="true" />
                              </PromoOutboundLink>
                            )}
                            <CopyShareButton
                              path={promoSharePath({
                                id: alt.id,
                                slug: alt.slug,
                                hasDetailPage: alt.has_detail_page,
                              })}
                              promoTitle={`${alt.bank_name} ${alt.title}`}
                              bank={alt.bank_name}
                              placement="flagship_alternative"
                              className={styles.cardShareBtn}
                              copiedClassName={styles.shareBtnCopied}
                              iconSize={14}
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Above-the-Fold Hero */}
        <section className={styles.intro}>
          <div className={styles.badgeCluster} style={{ marginBottom: 12 }}>
            <BankLogoBadge
              name={bank?.name ?? promo.bank_name}
              logoUrl={bank?.logo_url}
              brandColor={bank?.brand_color}
            />
            {promo.discount_headline && (
              <span className={styles.discountBadge}>{promo.discount_headline}</span>
            )}
            {isExpired ? (
              <span className={styles.endedBadge}>
                Ended {promo.valid_until ? formatPromoDate(promo.valid_until, promo.bank_name) : ""}
              </span>
            ) : promo.status === "ending_soon" ? (
              <span className={styles.endingBadge}>
                {promo.days_remaining === 0 ? "Ends Today" : `Ending Soon (${promo.days_remaining}d left)`}
              </span>
            ) : (
              <span className={`${styles.freshnessBadge} ${styles.activeCountBadge}`}>Active</span>
            )}
          </div>

          <h1>
            {promo.bank_name}: {promo.title}
          </h1>

          <p className={styles.lede}>{promo.mechanics_summary[0]}</p>

          {promo.image_url && (
            <div className={styles.heroMedia}>
              <PromoImage
                src={promo.image_url}
                alt={`${promo.bank_name} credit card promo: ${promo.title}`}
                bank={promo.bank_name}
              />
            </div>
          )}

          <dl className={styles.quickFactsGrid}>
            <div className={styles.quickFactBox}>
              <dt>Eligible Cards</dt>
              <dd>{promo.eligible_cards.join(", ")}</dd>
            </div>
            {promo.min_spend && (
              <div className={styles.quickFactBox}>
                <dt>Minimum Spend</dt>
                <dd>{promo.min_spend}</dd>
              </div>
            )}
            {promo.max_discount && (
              <div className={styles.quickFactBox}>
                <dt>Max Discount / Cap</dt>
                <dd>{promo.max_discount}</dd>
              </div>
            )}
            {promo.valid_until && (
              <div className={styles.quickFactBox}>
                <dt>Valid Period</dt>
                <dd>Until {formatPromoDate(promo.valid_until, promo.bank_name)}</dd>
              </div>
            )}
          </dl>

          <div className={styles.heroActions}>
            {!isExpired && promo.external_url && (
              <PromoOutboundLink
                className={styles.heroPrimaryBtn}
                href={promo.external_url}
                target="_blank"
                rel="noopener noreferrer"
                bank={promo.bank_name}
                category={promo.category_tags[0] ?? ""}
                promoTitle={promo.title}
              >
                View Official {promo.bank_name} Promo &amp; Register{" "}
                <ExternalLink size={16} aria-hidden="true" />
              </PromoOutboundLink>
            )}
            <CopyShareButton
              path={promoSharePath({
                id: promo.id,
                slug: promo.slug,
                hasDetailPage: promo.has_detail_page,
              })}
              promoTitle={`${promo.bank_name} ${promo.title}`}
              bank={promo.bank_name}
              placement="flagship_hero"
              className={styles.heroShareBtn}
              copiedClassName={styles.shareBtnCopied}
              label="Copy link"
              copiedLabel="Link copied!"
              iconSize={16}
            />
            {bank && (
              <Link className={styles.heroSecondaryBtn} href={bank.hub_path}>
                All {bank.name} Credit Card Promos <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>

        {/* Full Mechanics Breakdown */}
        <section className={styles.section} aria-label="Full promo mechanics">
          <div className={styles.mechanicsBody}>
            {promo.full_mechanics_sections?.map((sec) => (
              <article className={styles.mechanicsCard} key={sec.heading}>
                <h2>{sec.heading}</h2>
                {sec.paragraphs?.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
                {sec.bullets && (
                  <ul>
                    {sec.bullets.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
                {sec.table && (
                  <div className={styles.tableScroll} style={{ marginTop: 14 }}>
                    <table className={styles.summaryTable}>
                      <thead>
                        <tr>
                          {sec.table.headers.map((header) => (
                            <th scope="col" key={header}>
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((row, rowIdx) => (
                          <tr key={rowIdx}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </article>
            ))}

            <article className={styles.mechanicsCard}>
              <h2>Quick Verification Details</h2>
              <div className={styles.metaGrid} style={{ borderTop: 0, paddingTop: 0 }}>
                <div className={styles.metaRow}>
                  <CreditCard size={16} aria-hidden="true" />
                  <span>
                    <strong>Card Eligibility:</strong> {promo.eligible_cards.join(", ")}
                  </span>
                </div>
                {promo.valid_days && (
                  <div className={styles.metaRow}>
                    <Tag size={16} aria-hidden="true" />
                    <span>
                      <strong>Valid Days:</strong> {promo.valid_days}
                    </span>
                  </div>
                )}
                <div className={styles.metaRow}>
                  <CalendarDays size={16} aria-hidden="true" />
                  <span>
                    <strong>Last Verified:</strong>{" "}
                    <time dateTime={promo.last_verified_at}>
                      {formatPromoDate(promo.last_verified_at, promo.bank_name)}
                    </time>
                  </span>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Contextual Bank Acquisition CTA */}
        {bank && (
          <section className={styles.section}>
            <aside className={styles.ctaBanner}>
              <div className={styles.ctaBannerCopy}>
                <h3>{bank.acquisition_cta_title}</h3>
                <p>{bank.acquisition_cta_description}</p>
              </div>
              <Link className={styles.ctaBannerButton} href={bank.acquisition_cta_url}>
                {bank.acquisition_cta_label} <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </aside>
          </section>
        )}

        {/* Parent Bank, Merchant & Tier 1 Hub Links */}
        <section className={styles.section} aria-labelledby="parent-hubs-heading">
          <div className={styles.sectionHeader}>
            <h2 id="parent-hubs-heading">Related Promo Hubs</h2>
          </div>
          <div className={styles.crossLinkGrid}>
            {bank && (
              <Link className={styles.crossLinkPill} href={bank.hub_path}>
                {bank.name} Credit Card Promos <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
            {merchantHubs.map((m) => (
              <Link className={styles.crossLinkPill} href={m.hub_path} key={m.id}>
                {m.short_name} Promos <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ))}
            <Link className={styles.crossLinkPill} href="/no-annual-fee-for-life-credit-cards-ph">
              NAFFL Credit Cards PH <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link className={styles.crossLinkPill} href="/credit-card-cashback-promos-ph">
              Cashback Promos PH <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link className={styles.crossLinkPill} href="/50-off-dining-credit-card-promos">
              50% Off Dining Promos <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className={styles.section} style={{ borderBottom: 0 }}>
          <p className={styles.disclaimer}>
            CreditCardPromos.ph is an independent directory, not {promo.bank_name}&apos;s official website. Always verify exact spend tiers, exclusions, and deadlines on the official {promo.bank_name} promo page before transacting.
          </p>
        </section>
      </main>

      <footer className={styles.footer}>
        <Link href="/">All Bank Promos</Link>
        <Link href="/no-annual-fee-for-life-credit-cards-ph">NAFFL Cards</Link>
        <Link href="/50-off-dining-credit-card-promos">50% Off Dining</Link>
        <Link href="/guides">All Guides</Link>
        <Link href="/privacy-policy">Privacy Policy</Link>
        <Link href="/terms-of-use">Terms of Use</Link>
      </footer>
    </div>
  );
}
