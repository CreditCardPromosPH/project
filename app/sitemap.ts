import type { MetadataRoute } from "next";
import meta from "./data/meta.json";
import { categoryGuides } from "./lib/category-guide";
import { ALL_HUBS } from "./lib/hubs";
import { getFlagshipPromos } from "./lib/promos-engine";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = "https://www.creditcardpromos.ph";
  const flagshipPromos = getFlagshipPromos();

  const dataPages = [
    "",
    "/guides",
    "/credit-card-promos-philippines",
    ...ALL_HUBS.map((hub) => hub.path),
    ...categoryGuides.map((guide) => guide.path),
  ];

  const uniqueDataPages = [...new Set(dataPages)];

  return [
    ...uniqueDataPages.map((path) => ({
      url: `${origin}${path || "/"}`,
      lastModified: meta.checkedAt,
    })),
    ...flagshipPromos
      .filter((promo) => promo.has_detail_page && promo.slug)
      .map((promo) => ({
        url: `${origin}/promos/${promo.slug}`,
        lastModified: promo.last_verified_at || meta.checkedAt,
      })),
    { url: `${origin}/privacy-policy` },
    { url: `${origin}/terms-of-use` },
  ];
}
