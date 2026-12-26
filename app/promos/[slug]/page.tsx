import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FlagshipPromoView from "../../components/hub/FlagshipPromoView";
import { FLAGSHIP_PROMOS } from "../../data/flagship-promos";
import { getFlagshipPromoBySlug } from "../../lib/promos-engine";
import { DEFAULT_OG_IMAGE } from "../../lib/site-metadata";

export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return FLAGSHIP_PROMOS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const promo = getFlagshipPromoBySlug(slug);
  if (!promo || !promo.has_detail_page || !promo.slug) return {};

  const title = `${promo.bank_name} ${promo.title} — Mechanics, Eligible Cards & Dates`;
  const description =
    promo.mechanics_summary[0] ??
    `Check eligible cards, spend mechanics, and validity dates for ${promo.bank_name} ${promo.title} on CreditCardPromos.ph.`;
  const canonicalPath = `/promos/${promo.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title,
      description,
      url: `https://www.creditcardpromos.ph${canonicalPath}`,
      siteName: "CreditCardPromos.ph",
      locale: "en_PH",
      type: "article",
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function FlagshipPromoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const promo = getFlagshipPromoBySlug(slug);
  if (!promo || !promo.has_detail_page) {
    notFound();
  }
  return <FlagshipPromoView promo={promo} />;
}
