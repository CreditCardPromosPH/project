import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays } from "lucide-react";
import metaJson from "../data/meta.json";
import { categoryGuides } from "../lib/category-guide";
import { ALL_HUBS, manilaMonthYear } from "../lib/hubs";

type PromoMeta = {
  checkedAt: string;
  listedOffers: number;
  banks: string[];
  categories: string[];
};

const promoMeta = metaJson as PromoMeta;

function formatLongDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export const metadata: Metadata = {
  title: "Guides & Promo Hubs | CreditCardPromos.ph",
  description:
    "Browse Philippine credit card promo hubs by bank, merchant, NAFFL offers, welcome gifts, 50% off dining, cashback, and airport lounge access.",
  alternates: {
    canonical: "/guides",
  },
};

export default function GuidesPage() {
  const updatedLabel = formatLongDate(promoMeta.checkedAt);
  const monthYear = manilaMonthYear();

  const tier1Hubs = ALL_HUBS.filter((h) => h.tier === "tier1");
  const tier2Hubs = ALL_HUBS.filter((h) => h.tier === "tier2");
  const tier3Hubs = ALL_HUBS.filter((h) => h.tier === "tier3");

  const articles = [
    ...tier1Hubs.map((hub) => ({
      title: hub.h1Template(monthYear),
      description: hub.description,
      href: hub.path,
      updated: updatedLabel,
      kicker: hub.kicker,
    })),
    ...tier2Hubs.map((hub) => ({
      title: hub.shortTitle,
      description: hub.description,
      href: hub.path,
      updated: updatedLabel,
      kicker: hub.kicker,
    })),
    ...tier3Hubs.map((hub) => ({
      title: hub.shortTitle,
      description: hub.description,
      href: hub.path,
      updated: updatedLabel,
      kicker: hub.kicker,
    })),
    ...categoryGuides.map((guide) => ({
      title: guide.title.replace(" | Current Offers", ""),
      description: guide.description,
      href: guide.path,
      updated: updatedLabel,
      kicker: `${guide.label} promo guide`,
    })),
    {
      title: "Credit Card Promos Philippines: Best Current Offers",
      description:
        "A practical guide to comparing Philippine credit card promos by bank, promo type, reward value, and expiry date.",
      href: "/credit-card-promos-philippines",
      updated: updatedLabel,
      kicker: "Credit card promo guide",
    },
  ];

  return (
    <main className="guide-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand" href="/" aria-label="Credit Card Promos home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="brand-logo" src="/logo.svg" alt="" width="720" height="180" />
          </Link>
          <nav className="guide-page-nav" aria-label="Primary navigation">
            <Link href="/">Home</Link>
            <Link href="/no-annual-fee-for-life-credit-cards-ph">NAFFL</Link>
            <Link href="/50-off-dining-credit-card-promos">50% Dining</Link>
            <Link href="/guides">Guides</Link>
          </nav>
        </div>
      </header>

      <article className="guides-index">
        <section className="guides-index-hero">
          <p className="eyebrow">Guides &amp; Promo Hubs</p>
          <h1>Philippine Credit Card Promo Hubs</h1>
          <p>
            Browse evergreen promo hubs by bank, merchant, and offer type—including NAFFL cards, welcome gifts, 50% off
            dining, cashback, and airport lounge access.
          </p>
        </section>

        <section className="articles-list" aria-label="All promo hubs and guides">
          {articles.map((article) => (
            <Link className="article-link-card" href={article.href} key={article.href}>
              <span className="article-icon" aria-hidden="true">
                <BookOpen size={24} />
              </span>
              <span className="article-card-copy">
                <span className="article-kicker">{article.kicker}</span>
                <strong>{article.title}</strong>
                <span>{article.description}</span>
                <span className="article-updated">
                  <CalendarDays size={16} />
                  Updated {article.updated}
                </span>
              </span>
              <ArrowRight className="article-arrow" size={22} aria-hidden="true" />
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
