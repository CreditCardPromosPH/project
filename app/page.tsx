import type { Metadata } from "next";
import meta from "./data/meta.json";
import HomeDirectory from "./components/home/HomeDirectory";
import { HomeHubFooter, HomeHubQuickLinks } from "./components/home/HomeHubLinks";
import { manilaMonthYear } from "./lib/hubs";
import { DEFAULT_OG_IMAGE } from "./lib/site-metadata";

export const revalidate = 3600;

const SITE_URL = "https://www.creditcardpromos.ph";
const ROUNDED_OFFER_COUNT = Math.floor(meta.listedOffers / 100) * 100;

function getHomeSeoCopy() {
  const monthYear = manilaMonthYear();
  return {
    title: `Credit Card Promos Philippines (${monthYear}) — ${ROUNDED_OFFER_COUNT.toLocaleString()}+ Bank Deals & 50% Off Dining`,
    description: `Compare ${meta.listedOffers.toLocaleString()} active Philippine credit card promos for ${monthYear} across BPI, BDO, Metrobank, UnionBank, RCBC, EastWest & Security Bank — 50% off dining, NAFFL, cashback & travel.`,
  };
}

export function generateMetadata(): Metadata {
  const { title, description } = getHomeSeoCopy();
  return {
    title,
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: "CreditCardPromos.ph",
      locale: "en_PH",
      type: "website",
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export default function HomePage() {
  const { description } = getHomeSeoCopy();
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "CreditCardPromos.ph",
    url: SITE_URL,
    inLanguage: "en-PH",
    description,
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "CreditCardPromos.ph",
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c") }}
      />
      <HomeDirectory
        heading={
          <section className="page-heading">
            <div className="hero-copy">
              <h1>
                Credit Card Promos <span>Philippines</span>
              </h1>
              <p className="hero-description">
                Browse current credit card promos from Philippine banks, all in one place.
              </p>
            </div>
            <HomeHubQuickLinks />
          </section>
        }
        footer={<HomeHubFooter />}
      />
    </>
  );
}
