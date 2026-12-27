import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FlagshipPromoView from "../../components/hub/FlagshipPromoView";
import { FLAGSHIP_PROMOS } from "../../data/flagship-promos";
import {
  SITE_URL,
  buildPromoShareDescription,
  resolvePromoOgImage,
} from "../../lib/promo-share";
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
  const description = buildPromoShareDescription({
    bankName: promo.bank_name,
    title: promo.title,
    summary: promo.mechanics_summary[0],
    validUntil: promo.valid_until,
    isDateConfirmed: promo.is_date_confirmed,
    isExpired: promo.status === "expired",
  });
  const canonicalPath = `/promos/${promo.slug}`;
  const ogImage = resolvePromoOgImage(promo.image_url);

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      siteName: "CreditCardPromos.ph",
      locale: "en_PH",
      type: "article",
      images: ogImage
        ? [{ url: ogImage, alt: `${promo.bank_name} credit card promo: ${promo.title}` }]
        : [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage ?? DEFAULT_OG_IMAGE.url],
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
