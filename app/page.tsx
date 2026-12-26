import type { Metadata } from "next";
import HomeDirectory from "./components/home/HomeDirectory";
import { HomeHubFooter, HomeHubQuickLinks } from "./components/home/HomeHubLinks";
import { DEFAULT_OG_IMAGE } from "./lib/site-metadata";

const SITE_URL = "https://www.creditcardpromos.ph";
const HOME_TITLE = "Credit Card Promos Philippines | Latest Bank Offers";
const HOME_DESCRIPTION =
  "Browse current credit card promos from Philippine banks. Compare dining, cashback, travel, installment, NAFFL, and welcome gifts before you apply or pay.";

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    siteName: "CreditCardPromos.ph",
    locale: "en_PH",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "CreditCardPromos.ph",
  url: SITE_URL,
  inLanguage: "en-PH",
  description: HOME_DESCRIPTION,
  publisher: {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "CreditCardPromos.ph",
    url: SITE_URL,
  },
};

export default function HomePage() {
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
