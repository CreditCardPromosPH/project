import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FlagshipPromoView from "../../components/hub/FlagshipPromoView";
import SharedPromoView from "../../components/hub/SharedPromoView";
import {
  SITE_URL,
  buildPromoShareDescription,
  resolvePromoOgImage,
} from "../../lib/promo-share";
import { getPromoById } from "../../lib/promos-engine";
import { DEFAULT_OG_IMAGE } from "../../lib/site-metadata";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const promo = getPromoById(id);
  if (!promo) {
    return {
      title: "Promo Not Found | CreditCardPromos.ph",
      robots: { index: false, follow: true },
    };
  }

  const title = `${promo.bank_name}: ${promo.title}`;
  const description = buildPromoShareDescription({
    bankName: promo.bank_name,
    title: promo.title,
    summary: promo.mechanics_summary[0],
    validUntil: promo.valid_until,
    isDateConfirmed: promo.is_date_confirmed,
    isExpired: promo.status === "expired",
  });
  const ogImage = resolvePromoOgImage(promo.image_url);
  const shareUrl = `${SITE_URL}/p/${encodeURIComponent(promo.id)}`;

  return {
    title,
    description,
    robots: {
      index: false,
      follow: true,
    },
    ...(promo.has_detail_page && promo.slug
      ? { alternates: { canonical: `/promos/${promo.slug}` } }
      : {}),
    openGraph: {
      title,
      description,
      url: shareUrl,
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

export default async function SharedPromoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const promo = getPromoById(id);
  if (!promo) {
    notFound();
  }

  if (promo.has_detail_page && promo.slug) {
    return <FlagshipPromoView promo={promo} />;
  }

  return <SharedPromoView promo={promo} />;
}
