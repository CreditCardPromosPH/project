import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryPromoGuide from "../components/category-guide/CategoryPromoGuide";
import HubPageView from "../components/hub/HubPageView";
import { categoryGuideForSlug, categoryGuides } from "../lib/category-guide";
import { ALL_HUBS, hubForSlug, manilaMonthYear, promosForHub } from "../lib/hubs";
import { hubSeoDescription, hubSeoTitle } from "../lib/hub-seo";
import { manilaDate } from "../lib/bank-promos";
import { getAllNormalizedPromos } from "../lib/promos-engine";
import { DEFAULT_OG_IMAGE } from "../lib/site-metadata";

export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  const seen = new Set<string>();
  const slugs: Array<{ pageSlug: string }> = [];
  for (const hub of ALL_HUBS) {
    if (!seen.has(hub.slug)) {
      seen.add(hub.slug);
      slugs.push({ pageSlug: hub.slug });
    }
  }
  for (const guide of categoryGuides) {
    if (!seen.has(guide.slug)) {
      seen.add(guide.slug);
      slugs.push({ pageSlug: guide.slug });
    }
  }
  return slugs;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pageSlug: string }>;
}): Promise<Metadata> {
  const { pageSlug } = await params;

  const hub = hubForSlug(pageSlug);
  if (hub) {
    const monthYear = manilaMonthYear();
    const { active } = promosForHub(hub, getAllNormalizedPromos(manilaDate()));
    const title = hubSeoTitle(hub, monthYear, active.length);
    const description = hubSeoDescription(hub, active.length);
    return {
      title,
      description,
      alternates: { canonical: hub.path },
      openGraph: {
        title,
        description,
        url: `https://www.creditcardpromos.ph${hub.path}`,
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

  const categoryGuide = categoryGuideForSlug(pageSlug);
  if (categoryGuide) {
    return {
      title: categoryGuide.title,
      description: categoryGuide.description,
      alternates: { canonical: categoryGuide.path },
      openGraph: {
        title: categoryGuide.title,
        description: categoryGuide.description,
        url: `https://www.creditcardpromos.ph${categoryGuide.path}`,
        siteName: "CreditCardPromos.ph",
        locale: "en_PH",
        type: "website",
        images: [DEFAULT_OG_IMAGE],
      },
      twitter: {
        card: "summary_large_image",
        title: categoryGuide.title,
        description: categoryGuide.description,
        images: [DEFAULT_OG_IMAGE.url],
      },
    };
  }

  return {};
}

export default async function PromoGuidePage({
  params,
}: {
  params: Promise<{ pageSlug: string }>;
}) {
  const { pageSlug } = await params;

  const hub = hubForSlug(pageSlug);
  if (hub) return <HubPageView hub={hub} />;

  const categoryGuide = categoryGuideForSlug(pageSlug);
  if (categoryGuide) return <CategoryPromoGuide guide={categoryGuide} />;

  notFound();
}
