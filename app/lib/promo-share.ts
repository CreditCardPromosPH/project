import { formatPromoDate } from "./bank-promos.ts";

export const SITE_URL = "https://www.creditcardpromos.ph";

export function promoSharePath(params: {
  id: string;
  slug?: string | null;
  hasDetailPage?: boolean;
}): string {
  if (params.hasDetailPage && params.slug) {
    return `/promos/${params.slug}`;
  }
  return `/p/${encodeURIComponent(params.id)}`;
}

export function promoShareUrl(path: string, origin?: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const base = (origin || SITE_URL).replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function resolvePromoOgImage(imageUrl: string | null | undefined): string | null {
  const trimmed = imageUrl?.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/")) {
    return `${SITE_URL}${trimmed}`;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function buildPromoShareDescription(params: {
  bankName: string;
  title: string;
  summary?: string | null;
  validUntil?: string | null;
  isDateConfirmed?: boolean;
  isExpired?: boolean;
}): string {
  const base =
    params.summary?.trim() ||
    `Check eligible cards, spend mechanics, and validity dates for ${params.bankName} ${params.title}.`;

  if (params.isExpired) {
    const endedSuffix = params.validUntil
      ? ` Ended ${formatPromoDate(params.validUntil, params.bankName)}.`
      : " This promo has ended.";
    return `${base}${base.endsWith(".") ? "" : "."}${endedSuffix}`;
  }

  if (params.isDateConfirmed && params.validUntil) {
    const validSuffix = ` Valid until ${formatPromoDate(params.validUntil, params.bankName)}.`;
    return `${base}${base.endsWith(".") ? "" : "."}${validSuffix}`;
  }

  return base;
}
