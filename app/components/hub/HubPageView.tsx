import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronRight, ExternalLink, Sparkles } from "lucide-react";
import meta from "../../data/meta.json";
import { BANKS, getBankById } from "../../data/banks";
import { formatPromoDate, manilaDate } from "../../lib/bank-promos";
import { emptyMerchantStatusNotice, hubSeoDescription, hubSeoTitle, isEmptyMerchantHub, manilaLongDate } from "../../lib/hub-seo";
import { getAcquisitionOffers, getAllNormalizedPromos, sortPromos } from "../../lib/promos-engine";
import { manilaMonthYear, promosForHub } from "../../lib/hubs";
import type { HubDefinition } from "../../lib/schema";
import PromoOutboundLink from "../PromoOutboundLink";
import AcquisitionOffersList from "./AcquisitionOffersList";
import BankLogoBadge from "./BankLogoBadge";
import DiningTopCardsStrip from "./DiningTopCardsStrip";
import HubComparisonTable from "./HubComparisonTable";
import HubInteractiveList from "./HubInteractiveList";
import PromoImage from "../bank-guide/PromoImage";
import styles from "./hub.module.css";

const SITE_URL = "https://www.creditcardpromos.ph";

export default function HubPageView({ hub }: { hub: HubDefinition }) {
  const today = manilaDate();
  const monthYear = manilaMonthYear();
  const allPromos = getAllNormalizedPromos(today);
  const { active, expired } = promosForHub(hub, allPromos);

  const bank = hub.bankId ? getBankById(hub.bankId) : undefined;
  const allAcquisitionOffers = hub.acquisitionOfferTypes
    ? getAcquisitionOffers(hub.acquisitionOfferTypes, today)
    : [];
  const acquisitionOffers = hub.bankId
    ? allAcquisitionOffers.filter((o) => o.bank_id === hub.bankId)
    : allAcquisitionOffers;
  const activeAcquisitionOffers = acquisitionOffers.filter((o) => o.status !== "expired");
  const hasActiveNafflOffer = activeAcquisitionOffers.some((o) => o.offer_type === "naffl");
  const acquisitionUrls = new Set(activeAcquisitionOffers.map((o) => o.apply_url.trim()));
  const additionalPromos = activeAcquisitionOffers.length
    ? active.filter((p) => !acquisitionUrls.has(p.external_url.trim()))
    : active;

  const bankColors = Object.fromEntries(BANKS.map((b) => [b.id, b.brand_color]));
  const pageUrl = `${SITE_URL}${hub.path}`;
  const seoTitle = hubSeoTitle(hub, monthYear, active.length);
  const seoDescription = hubSeoDescription(hub, active.length);
  const h1 = hub.h1Template(monthYear);
  const emptyMerchantHub = isEmptyMerchantHub(hub, active.length);
  const diningAlternatives = emptyMerchantHub
    ? sortPromos(
        allPromos.filter(
          (promo) =>
            promo.status !== "expired" &&
            promo.category_tags.includes("50-off-dining") &&
            !promo.merchant_ids.includes(hub.merchantId!),
        ),
        "featured",
      ).slice(0, 5)
    : [];

  const ctaConfig = bank
    ? {
        title: bank.acquisition_cta_title,
        description: bank.acquisition_cta_description,
        label: bank.acquisition_cta_label,
        url: bank.acquisition_cta_url,
        external: bank.acquisition_partner_type !== "internal_hub",
      }
    : {
        title: "Looking for a new Philippine credit card with waived fees?",
        description:
          "Compare active No Annual Fee for Life (NAFFL) and new-cardholder welcome gift promos across major PH banks.",
        label: "Compare NAFFL Credit Cards PH",
        url: "/no-annual-fee-for-life-credit-cards-ph",
        external: false,
      };

  const itemListEntries = active.slice(0, 20).map((promo, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Thing",
      name: `${promo.bank_name}: ${promo.title}`,
      ...(promo.has_detail_page && promo.slug
        ? { url: `${SITE_URL}/promos/${promo.slug}` }
        : promo.external_url
          ? { url: promo.external_url }
          : {}),
    },
  }));

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${pageUrl}#webpage`,
      name: seoTitle,
      headline: h1,
      description: seoDescription,
      url: pageUrl,
      inLanguage: "en-PH",
      dateModified: meta.checkedAt,
      isPartOf: { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "CreditCardPromos.ph", url: SITE_URL },
      ...(itemListEntries.length
        ? { mainEntity: { "@id": `${pageUrl}#promo-list` } }
        : {}),
      publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "CreditCardPromos.ph", url: SITE_URL },
    },
    ...(itemListEntries.length
      ? [{
          "@context": "https://schema.org",
          "@type": "ItemList",
          "@id": `${pageUrl}#promo-list`,
          name: h1,
          numberOfItems: itemListEntries.length,
          itemListElement: itemListEntries,
        }]
      : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement:
        bank && hub.bankCategoryTag
          ? [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: `${bank.name} Credit Card Promos`, item: `${SITE_URL}${bank.hub_path}` },
              { "@type": "ListItem", position: 3, name: hub.shortTitle, item: pageUrl },
            ]
          : [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
              { "@type": "ListItem", position: 3, name: hub.shortTitle, item: pageUrl },
            ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: hub.faqs.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ];

  const activeHeadlineCount = activeAcquisitionOffers.length + additionalPromos.length;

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
            <Link href="/no-annual-fee-for-life-credit-cards-ph">NAFFL</Link>
            <Link href="/50-off-dining-credit-card-promos">50% Dining</Link>
            <Link href="/guides">Guides</Link>
          </nav>
        </div>
      </header>

      <main className={styles.content} id="hub-content">
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight size={14} aria-hidden="true" />
          {bank && hub.bankCategoryTag ? (
            <Link href={bank.hub_path}>{bank.name} Credit Card Promos</Link>
          ) : (
            <Link href="/guides">Guides</Link>
          )}
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{hub.shortTitle}</span>
        </nav>

        {/* 1. Dynamic SEO Header & Freshness Bar */}
        <section className={styles.intro}>
          {bank ? (
            <div style={{ marginBottom: 10 }}>
              <BankLogoBadge
                name={bank.name}
                logoUrl={bank.logo_url}
                brandColor={bank.brand_color}
              />
            </div>
          ) : (
            <p className={styles.kicker}>{hub.kicker}</p>
          )}
          <h1>{h1}</h1>
          <p className={styles.lede}>{hub.intro}</p>
          <div className={styles.freshnessBar}>
            <span className={styles.freshnessBadge}>
              <CalendarDays size={15} aria-hidden="true" />
              Last Updated:{" "}
              <time dateTime={meta.checkedAt}>{formatPromoDate(meta.checkedAt)}</time>
            </span>
            <span className={`${styles.freshnessBadge} ${styles.activeCountBadge}`}>
              <Sparkles size={15} aria-hidden="true" />
              {activeHeadlineCount.toLocaleString()} Active {activeHeadlineCount === 1 ? "Promo" : "Promos"}
            </span>
          </div>
          {hub.subNavLinks && hub.subNavLinks.length > 0 && (
            <nav className={styles.bankSubNav} aria-label={`${bank?.name ?? hub.shortTitle} category shortcuts`}>
              {hub.subNavLinks.map((item) => {
                const isCurrent = item.href === hub.path;
                return isCurrent ? (
                  <span
                    className={`${styles.bankSubNavPill} ${styles.bankSubNavPillActive}`}
                    aria-current="page"
                    key={item.href}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link className={styles.bankSubNavPill} href={item.href} key={item.href}>
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </section>

        {emptyMerchantHub && (
          <section className={styles.section} aria-labelledby="merchant-status-heading">
            <div className={styles.statusNotice}>
              <h2 id="merchant-status-heading">{emptyMerchantStatusNotice(hub, manilaLongDate())}</h2>
              <p>
                This recurring merchant hub stays available while bank campaigns refresh. The offers below are current 50% off dining alternatives, not {hub.shortTitle.replace(/ Credit Card Promos$/, "")} listings.
              </p>
            </div>
          </section>
        )}

        {emptyMerchantHub && diningAlternatives.length > 0 && (
          <section className={styles.section} aria-labelledby="dining-alternatives-heading">
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="dining-alternatives-heading">Active 50% off dining alternatives</h2>
                <p className={styles.sectionSub}>
                  These are current dining offers from other merchants, shown so you still have usable options today.
                </p>
              </div>
              <Link href="/50-off-dining-credit-card-promos">See all 50% off dining promos</Link>
            </div>
            <div className={styles.promoGrid}>
              {diningAlternatives.map((promo) => (
                <article className={styles.promoCard} key={`alt-${promo.id}`}>
                  <div className={styles.promoMedia}>
                    <PromoImage
                      src={promo.image_url}
                      alt={`${promo.bank_name} credit card promo: ${promo.title}`}
                      bank={promo.bank_name}
                    />
                  </div>
                  <div className={styles.cardHeaderBand}>
                    <span className={styles.bankPill}>{promo.bank_name}</span>
                    {promo.discount_headline && (
                      <span className={styles.discountBadge}>{promo.discount_headline}</span>
                    )}
                  </div>
                  <div className={styles.cardBody}>
                    <h3 className={styles.cardTitle}>{promo.title}</h3>
                    <p className={styles.disclaimer}>{promo.mechanics_summary[0]}</p>
                    <div className={styles.cardActions}>
                      {promo.has_detail_page && promo.slug ? (
                        <Link className={styles.primaryAction} href={`/promos/${promo.slug}`}>
                          <span>Full Mechanics</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      ) : promo.external_url ? (
                        <PromoOutboundLink
                          className={styles.primaryAction}
                          href={promo.external_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          bank={promo.bank_name}
                          category="50-off-dining"
                          promoTitle={promo.title}
                        >
                          <span>View Official Promo</span>
                          <ExternalLink size={15} aria-hidden="true" />
                        </PromoOutboundLink>
                      ) : (
                        <span className={styles.disclaimer}>Official bank link unavailable</span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {emptyMerchantHub && expired.length > 0 && (
          <section className={styles.section} aria-label="Recently ended promos">
            <div className={styles.sectionHeader}>
              <h2>Recently ended {hub.shortTitle}</h2>
              <p className={styles.sectionSub}>These offers have ended and are shown for reference only.</p>
            </div>
            <div className={styles.expiredList}>
              {expired.slice(0, 12).map((promo) => (
                <article className={`${styles.expiredCard} ${styles.expiredCardStrong}`} key={`expired-${promo.id}`}>
                  <span className={styles.endedBadge}>
                    Ended {promo.valid_until ? formatPromoDate(promo.valid_until, promo.bank_name) : ""}
                  </span>
                  <h3>
                    {promo.bank_name}: {promo.title}
                  </h3>
                  <p>{promo.mechanics_summary[0]}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Top Banks for 50% Off Dining spotlight (pre-wired for affiliate links) */}
        {(hub.id === "50-off-dining" || hub.id === "merchant-hotel-buffets" || hub.id === "merchant-bistro-group") && (
          <DiningTopCardsStrip allPromos={allPromos} today={today} />
        )}

        {/* Comparison table for NAFFL, Airport Lounge, and 50% Off Dining hubs */}
        {(hub.id === "naffl" || hub.id === "airport-lounge" || hub.id === "50-off-dining") && (
          <HubComparisonTable
            kind={
              hub.id === "naffl"
                ? "naffl"
                : hub.id === "50-off-dining"
                  ? "dining-50"
                  : "lounge"
            }
            promos={active}
          />
        )}

        {/* Curated Acquisition Offers (NAFFL / Welcome Gifts Tier 1 & Bank NAFFL Hubs) */}
        {activeAcquisitionOffers.length > 0 && (
          <AcquisitionOffersList
            offers={activeAcquisitionOffers}
            heading={
              bank && hub.bankCategoryTag === "naffl"
                ? hasActiveNafflOffer
                  ? `Active ${bank.name} NAFFL Offers`
                  : `Active ${bank.name} Welcome Cashback & Sign-Up Offers`
                : `Active ${hub.id === "naffl" ? "NAFFL" : "Welcome Gift"} Offers by Bank`
            }
            subtitle={
              bank && hub.bankCategoryTag === "naffl" && !hasActiveNafflOffer
                ? `${bank.name} does not currently list an active permanent NAFFL promo in our latest snapshot, so we've highlighted its current welcome cashback offers below.`
                : "Verified from official Philippine bank promo listings. Confirm card tier, spend window, and new-to-bank rules before applying."
            }
          />
        )}

        {/* 2-5. Interactive Filter Bar, Scannable Hybrid Cards, Acquisition CTAs */}
        {!emptyMerchantHub && (activeAcquisitionOffers.length === 0 || additionalPromos.length > 0) && (
          <HubInteractiveList
            promos={additionalPromos}
            bankColors={bankColors}
            showBankFilter={hub.showBankFilter}
            showCategoryFilter={hub.showCategoryFilter}
            monthYear={monthYear}
            hubShortTitle={hub.shortTitle}
            emptyStateNote={hub.emptyStateNote}
            cta={ctaConfig}
            fallbackLinks={hub.crossLinks}
          />
        )}

        {/* Internal Linking Matrix */}
        <section className={styles.section} aria-labelledby="related-hubs-heading">
          <div className={styles.sectionHeader}>
            <h2 id="related-hubs-heading">Explore Related Credit Card Promo Hubs</h2>
          </div>
          <div className={styles.crossLinkGrid}>
            {hub.crossLinks.map((link) => (
              <Link className={styles.crossLinkPill} href={link.href} key={link.href}>
                {link.label} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        {/* Contextual FAQ Accordion */}
        <section className={styles.section} aria-labelledby="faq-heading">
          <div className={styles.sectionHeader}>
            <h2 id="faq-heading">Frequently Asked Questions</h2>
          </div>
          <div className={styles.faqList}>
            {hub.faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Recently Ended Promos Accordion (Collapsed by Default) */}
        {!emptyMerchantHub && expired.length > 0 && (
          <section className={styles.section} aria-label="Recently ended promos">
            <details className={styles.expiredAccordion}>
              <summary>
                Recently Ended {hub.shortTitle} ({expired.length}) — Reference Archive
              </summary>
              <div className={styles.expiredList}>
                {expired.slice(0, 12).map((promo) => (
                  <article className={styles.expiredCard} key={`expired-${promo.id}`}>
                    <span className={styles.endedBadge}>
                      Ended {promo.valid_until ? formatPromoDate(promo.valid_until, promo.bank_name) : ""}
                    </span>
                    <h4>
                      {promo.bank_name}: {promo.title}
                    </h4>
                    <p>{promo.mechanics_summary[0]}</p>
                  </article>
                ))}
              </div>
            </details>
          </section>
        )}

        {/* Independent Directory Notice */}
        <section className={styles.section} style={{ borderBottom: 0 }}>
          <p className={styles.disclaimer}>
            <strong>Independent directory notice:</strong> CreditCardPromos.ph is an independent Philippine credit card promo tracker and is not affiliated with or endorsed by any bank or card issuer. Listings reflect our latest check on{" "}
            <time dateTime={meta.checkedAt}>{formatPromoDate(meta.checkedAt)}</time>. Always verify eligible cards, spend thresholds, participating branches, and full terms on the official bank page before transacting.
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
