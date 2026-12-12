import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronRight, Sparkles } from "lucide-react";
import meta from "../../data/meta.json";
import { BANKS, getBankById } from "../../data/banks";
import { LOUNGE_CARD_ENTRIES } from "../../data/acquisition-offers";
import { formatPromoDate, manilaDate, bankDirectoryUrl } from "../../lib/bank-promos";
import { getAcquisitionOffers, getAllNormalizedPromos } from "../../lib/promos-engine";
import { manilaMonthYear, promosForHub } from "../../lib/hubs";
import type { HubDefinition } from "../../lib/schema";
import AcquisitionOffersList from "./AcquisitionOffersList";
import BankLogoBadge from "./BankLogoBadge";
import HubInteractiveList from "./HubInteractiveList";
import styles from "./hub.module.css";

const SITE_URL = "https://www.creditcardpromos.ph";

export default function HubPageView({ hub }: { hub: HubDefinition }) {
  const today = manilaDate();
  const monthYear = manilaMonthYear();
  const allPromos = getAllNormalizedPromos(today);
  const { active, expired } = promosForHub(hub, allPromos);

  const bank = hub.bankId ? getBankById(hub.bankId) : undefined;
  const acquisitionOffers = hub.acquisitionOfferTypes
    ? getAcquisitionOffers(hub.acquisitionOfferTypes, today)
    : [];
  const activeAcquisitionOffers = acquisitionOffers.filter((o) => o.status !== "expired");
  const acquisitionUrls = new Set(activeAcquisitionOffers.map((o) => o.apply_url.trim()));
  const additionalPromos = activeAcquisitionOffers.length
    ? active.filter((p) => !acquisitionUrls.has(p.external_url.trim()))
    : active;

  const bankColors = Object.fromEntries(BANKS.map((b) => [b.id, b.brand_color]));
  const pageUrl = `${SITE_URL}${hub.path}`;
  const seoTitle = hub.seoTitleTemplate(monthYear);
  const h1 = hub.h1Template(monthYear);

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
      description: hub.description,
      url: pageUrl,
      inLanguage: "en-PH",
      dateModified: meta.checkedAt,
      isPartOf: { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "CreditCardPromos.ph", url: SITE_URL },
      mainEntity: { "@id": `${pageUrl}#promo-list` },
      publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "CreditCardPromos.ph", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${pageUrl}#promo-list`,
      name: h1,
      numberOfItems: itemListEntries.length,
      itemListElement: itemListEntries,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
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
          <Link href="/guides">Guides</Link>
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
            {bank && (
              <Link className={styles.directoryLink} href={bankDirectoryUrl(bank.name)}>
                Open full {bank.name} directory <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>

        {/* Curated Acquisition Offers (NAFFL / Welcome Gifts Tier 1 Hubs) */}
        {activeAcquisitionOffers.length > 0 && (
          <AcquisitionOffersList
            offers={activeAcquisitionOffers}
            heading={`Active ${hub.id === "naffl" ? "NAFFL" : "Welcome Gift"} Offers by Bank`}
            subtitle="Verified from official Philippine bank promo listings. Confirm card tier, spend window, and new-to-bank rules before applying."
          />
        )}

        {/* Curated Airport Lounge Eligibility Dataset (Tier 1 Lounge Hub) */}
        {hub.showLoungeDataset && (
          <section className={styles.section} aria-labelledby="lounge-cards-heading">
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="lounge-cards-heading">
                  Philippine Credit Cards with Complimentary Airport Lounge Access
                </h2>
                <p className={styles.sectionSub}>
                  Overview of major NAIA (PAGSS, Marhaba) and international lounge access programs. Confirm current annual visit limits and companion fees on each issuer&apos;s official page before traveling.
                </p>
              </div>
            </div>
            <div className={styles.summaryTableWrap}>
              <div className={styles.tableScroll}>
                <table className={styles.summaryTable}>
                  <thead>
                    <tr>
                      <th scope="col">Bank &amp; Eligible Cards</th>
                      <th scope="col">Participating Lounges</th>
                      <th scope="col">Program &amp; Allowance</th>
                      <th scope="col">Guest &amp; Entry Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LOUNGE_CARD_ENTRIES.map((entry) => (
                      <tr key={entry.id}>
                        <td>
                          <span className={styles.tableBankTag}>{entry.bank_name}</span>
                          <a
                            className={styles.tableOfferLink}
                            href={entry.official_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {entry.card_name}
                          </a>
                        </td>
                        <td>{entry.lounges}</td>
                        <td>
                          <strong>{entry.network_program}</strong>
                          <div>{entry.access_allowance}</div>
                        </td>
                        <td>
                          <div>{entry.guest_policy}</div>
                          <div className={styles.disclaimer}>{entry.eligibility_note}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* 2-5. Interactive Filter Bar, Quick Summary Table, Scannable Hybrid Cards, Acquisition CTAs */}
        {(activeAcquisitionOffers.length === 0 || additionalPromos.length > 0) && (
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
        {expired.length > 0 && (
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
