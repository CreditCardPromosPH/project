import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronRight, ClipboardCheck, CreditCard, ExternalLink, Tag } from "lucide-react";
import { getBankById } from "../../data/banks";
import { formatPromoDate, manilaDate } from "../../lib/bank-promos";
import { promoSharePath } from "../../lib/promo-share";
import { getAllNormalizedPromos, sortPromos } from "../../lib/promos-engine";
import type { Promo } from "../../lib/schema";
import CopyShareButton from "../CopyShareButton";
import PromoOutboundLink from "../PromoOutboundLink";
import PromoImage from "../bank-guide/PromoImage";
import BankLogoBadge from "./BankLogoBadge";
import styles from "./hub.module.css";

export default function SharedPromoView({ promo }: { promo: Promo }) {
  const today = manilaDate();
  const bank = getBankById(promo.bank_id);
  const allPromos = getAllNormalizedPromos(today);

  const relatedBankPromos = sortPromos(
    allPromos.filter(
      (item) =>
        item.bank_id === promo.bank_id &&
        item.status !== "expired" &&
        item.id !== promo.id,
    ),
    "featured",
  ).slice(0, 3);

  const isExpired = promo.status === "expired";
  const sharePath = promoSharePath({
    id: promo.id,
    slug: promo.slug,
    hasDetailPage: promo.has_detail_page,
  });

  return (
    <div className={styles.page}>
      <header className={`site-header ${styles.header}`}>
        <div className={`site-header-inner ${styles.headerInner}`}>
          <Link className="brand" href="/" aria-label="Credit Card Promos home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="brand-logo" src="/logo.svg" alt="CreditCardPromos.ph" width="720" height="180" />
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

        {isExpired && (
          <div className={styles.expiredHeroBanner} role="status">
            <strong>
              Promo Ended
              {promo.valid_until
                ? ` on ${formatPromoDate(promo.valid_until, promo.bank_name)}`
                : ""}
            </strong>
            <span>
              This {promo.bank_name} promo has ended. Check active {promo.bank_name} promos below or browse the{" "}
              {bank ? (
                <Link href={bank.hub_path} style={{ textDecoration: "underline", fontWeight: 700 }}>
                  {bank.name} Credit Card Promos Hub
                </Link>
              ) : (
                <Link href="/" style={{ textDecoration: "underline", fontWeight: 700 }}>
                  main directory
                </Link>
              )}
              .
            </span>
          </div>
        )}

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
            {isExpired ? (
              <span className={styles.endedBadge}>
                Ended {promo.valid_until ? formatPromoDate(promo.valid_until, promo.bank_name) : ""}
              </span>
            ) : promo.status === "ending_soon" ? (
              <span className={styles.endingBadge}>
                {promo.days_remaining === 0
                  ? "Ends Today"
                  : `Ending Soon (${promo.days_remaining}d left)`}
              </span>
            ) : (
              <span className={`${styles.freshnessBadge} ${styles.activeCountBadge}`}>Active</span>
            )}
          </div>

          <h1>
            {promo.bank_name}: {promo.title}
          </h1>

          <p className={styles.lede}>{promo.mechanics_summary[0]}</p>

          {promo.registration_signal && (
            <div
              className={`drawer-reg-callout ${
                promo.registration_signal.kind === "promo_code" ? "is-code" : ""
              }`}
              style={{ maxWidth: 720, marginTop: 14 }}
            >
              <ClipboardCheck size={18} aria-hidden="true" />
              <div>
                <strong>{promo.registration_signal.label}</strong>
                <p>{promo.registration_signal.note}</p>
              </div>
            </div>
          )}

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
                <dd>
                  Until {formatPromoDate(promo.valid_until, promo.bank_name)}
                  {promo.valid_days ? ` (${promo.valid_days})` : ""}
                </dd>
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
                placement="shared_promo_hero"
              >
                View Official {promo.bank_name} Promo <ExternalLink size={16} aria-hidden="true" />
              </PromoOutboundLink>
            )}
            <CopyShareButton
              path={sharePath}
              promoTitle={`${promo.bank_name} ${promo.title}`}
              bank={promo.bank_name}
              placement="shared_promo_hero"
              className={styles.heroShareBtn}
              copiedClassName={styles.shareBtnCopied}
              label="Copy link"
              copiedLabel="Link copied!"
              iconSize={16}
            />
            {bank ? (
              <Link className={styles.heroSecondaryBtn} href={bank.hub_path}>
                All {bank.name} Promos <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <Link className={styles.heroSecondaryBtn} href="/">
                Browse All Promos <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>

        <section className={styles.section} aria-label="Promo verification notes">
          <article className={styles.mechanicsCard}>
            <h2>Offer Summary &amp; Verification</h2>
            <div className={styles.metaGrid} style={{ borderTop: 0, paddingTop: 0 }}>
              <div className={styles.metaRow}>
                <CreditCard size={16} aria-hidden="true" />
                <span>
                  <strong>Card Eligibility:</strong> {promo.eligible_cards.join(", ")}
                </span>
              </div>
              {promo.original_date_wording && (
                <div className={styles.metaRow}>
                  <Tag size={16} aria-hidden="true" />
                  <span>
                    <strong>Listed Dates:</strong> {promo.original_date_wording}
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
        </section>

        {relatedBankPromos.length > 0 && (
          <section className={styles.section} aria-labelledby="more-bank-promos-heading">
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="more-bank-promos-heading">
                  {isExpired
                    ? `Active ${promo.bank_name} Promos Right Now`
                    : `More Active ${promo.bank_name} Promos`}
                </h2>
              </div>
              {bank && (
                <Link className={styles.directoryLink} href={bank.hub_path}>
                  View all {bank.name} promos <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
            </div>
            <div className={styles.promoGrid}>
              {relatedBankPromos.map((alt) => {
                const altSharePath = promoSharePath({
                  id: alt.id,
                  slug: alt.slug,
                  hasDetailPage: alt.has_detail_page,
                });
                return (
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
                              placement="shared_promo_related"
                            >
                              <span>View Official Promo</span>
                              <ExternalLink size={15} aria-hidden="true" />
                            </PromoOutboundLink>
                          )}
                          <CopyShareButton
                            path={altSharePath}
                            promoTitle={`${alt.bank_name} ${alt.title}`}
                            bank={alt.bank_name}
                            placement="shared_promo_related"
                            className={styles.cardShareBtn}
                            copiedClassName={styles.shareBtnCopied}
                            iconSize={14}
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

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
        <Link href="/0-percent-installment-credit-card-promos-ph">0% Installment</Link>
        <Link href="/guides">All Guides</Link>
        <Link href="/privacy-policy">Privacy Policy</Link>
        <Link href="/terms-of-use">Terms of Use</Link>
      </footer>
    </div>
  );
}
