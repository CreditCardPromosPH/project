import promosJson from "../data/promos.json" with { type: "json" };
import expiredPromosJson from "../data/expired-promos.json" with { type: "json" };
import meta from "../data/meta.json" with { type: "json" };
import { getBankByName } from "../data/banks.ts";
import { MERCHANTS } from "../data/merchants.ts";
import { FLAGSHIP_BY_SLUG, FLAGSHIP_BY_URL, FLAGSHIP_PROMOS } from "../data/flagship-promos.ts";
import { CURATED_ACQUISITION_OFFERS } from "../data/acquisition-offers.ts";
import { manilaDate } from "./bank-promos.ts";
import type {
  AcquisitionOffer,
  AcquisitionOfferType,
  Promo,
  PromoCategoryTag,
  PromoLifecycleStatus,
} from "./schema.ts";

export type RawPromoRecord = {
  id: string;
  bank: string;
  promo: string;
  category?: string;
  categories: string[];
  summary: string;
  startDate: string | null;
  endDate: string | null;
  dateCheck: string;
  cardTypes: string;
  offerUrl: string;
  imageUrl: string;
  originalDateWording?: string;
  checkedDate?: string;
  dateAdded: string | null;
  sourceRow?: number;
};

export function validCalendarDate(value: string | null | undefined): string | null {
  const day = value?.slice(0, 10);
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const parsed = new Date(`${day}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day ? day : null;
}

export function diffCalendarDays(targetDay: string, referenceDay: string): number {
  const targetMs = Date.parse(`${targetDay}T00:00:00Z`);
  const refMs = Date.parse(`${referenceDay}T00:00:00Z`);
  return Math.round((targetMs - refMs) / 86_400_000);
}

export function computeLifecycleStatus(
  endDate: string | null | undefined,
  today: string,
  dateCheck?: string,
): { status: PromoLifecycleStatus; daysRemaining: number | null; isDateConfirmed: boolean } {
  const validEnd = validCalendarDate(endDate);
  if (dateCheck === "BPI marks expired" || dateCheck === "Past listed end") {
    const days = validEnd ? diffCalendarDays(validEnd, today) : null;
    return { status: "expired", daysRemaining: days, isDateConfirmed: Boolean(validEnd) };
  }
  if (!validEnd) {
    return { status: "active", daysRemaining: null, isDateConfirmed: false };
  }
  const daysRemaining = diffCalendarDays(validEnd, today);
  if (daysRemaining < 0) {
    return { status: "expired", daysRemaining, isDateConfirmed: true };
  }
  const isDateConfirmed = !dateCheck || dateCheck === "End date not passed";
  if (daysRemaining <= 7) {
    return { status: "ending_soon", daysRemaining, isDateConfirmed };
  }
  return { status: "active", daysRemaining, isDateConfirmed };
}

export function isDebitOnly(cardTypes: string): boolean {
  const lower = cardTypes.toLowerCase();
  return (
    lower.includes("debit") &&
    !/(credit|visa|mastercard|jcb|unionpay|american express|amex)/.test(lower)
  );
}

export function extractDiscountHeadline(title: string, summary: string): string | null {
  const text = `${title} ${summary}`;

  if (/\b(no annual fee for life|naffl|free annual fee for life|lifetime of free annual fees)\b/i.test(text)) {
    return "NAFFL";
  }

  const percentMatch = text.match(/\b(up to\s+)?(\d{1,2})%\s*(off|discount|cashback|cash back|rebate)\b/i);
  if (percentMatch) {
    const prefix = percentMatch[1] ? "Up to " : "";
    const pct = percentMatch[2];
    const kind = percentMatch[3].toLowerCase().startsWith("cash")
      ? "Cashback"
      : percentMatch[3].toLowerCase() === "rebate"
        ? "Rebate"
        : "OFF";
    return `${prefix}${pct}% ${kind}`;
  }

  const pesoCashback = text.match(
    /\b(up to\s+)?((?:₱|php|p)\s?[\d,]+(?:\.\d+)?k?)\s*(?:welcome\s+)?(cashback|cash back|rebate|off|discount|voucher|egc|egift|e-gift)\b/i,
  );
  if (pesoCashback) {
    const prefix = pesoCashback[1] ? "Up to " : "";
    const rawAmount = pesoCashback[2].replace(/^(?:php|p)\s*/i, "₱").replace(/\s+/g, "");
    const label = pesoCashback[3].toLowerCase().startsWith("cash")
      ? "Cashback"
      : pesoCashback[3].toUpperCase() === "EGC"
        ? "eGC"
        : pesoCashback[3][0].toUpperCase() + pesoCashback[3].slice(1).toLowerCase();
    return `${prefix}${rawAmount} ${label}`;
  }

  const zeroInstallment = text.match(/\b0%\s*(?:interest|installment|sip|real 0%)(?:\s*(?:up to|for)\s*(\d{1,2})\s*(?:months|mos\.?))?/i);
  if (zeroInstallment) {
    return zeroInstallment[1] ? `0% up to ${zeroInstallment[1]} mos` : "0% Installment";
  }

  if (/\bbuy\s*1\s*(?:get|take)\s*1\b|\b1\s*\+\s*1\b/i.test(text)) {
    return "Buy 1 Get 1";
  }

  if (/\bfree\s+(?:lounge|access|night|gift|delivery)\b/i.test(text)) {
    const m = text.match(/\bfree\s+(lounge|access|night|gift|delivery)\b/i);
    if (m) return `FREE ${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()}`;
  }

  return null;
}

export function extractMinSpend(text: string): string | null {
  const match = text.match(
    /(?:minimum|min\.?)\s+(?:single-receipt\s+)?(?:spend|bill|purchase|order)(?:\s+of)?\s*((?:₱|php|p)\s?[\d,]+(?:\.\d+)?)/i,
  );
  if (!match) return null;
  return match[1].replace(/^(?:php|p)\s*/i, "₱").replace(/\s+/g, "");
}

export function extractMaxDiscount(text: string): string | null {
  const match = text.match(
    /(?:maximum|max\.?|capped at|cap of)\s+(?:discount|cashback|rebate|savings)?(?:\s+of)?\s*((?:₱|php|p)\s?[\d,]+(?:\.\d+)?)/i,
  );
  if (!match) return null;
  return match[1].replace(/^(?:php|p)\s*/i, "₱").replace(/\s+/g, "");
}

export function extractValidDays(text: string): string | null {
  const lower = text.toLowerCase();
  if (/\bmon(?:day)?\s*(?:to|–|-)\s*fri(?:day)?\b|\bweekdays?\s+only\b/.test(lower)) return "Weekdays (Mon–Fri)";
  if (/\bweekends?\s+only\b|\bsat(?:urday)?\s*(?:&|and|to|-)\s*sun(?:day)?\b/.test(lower)) return "Weekends";
  if (/\bavailable daily\b|\bdaily\b/.test(lower)) return "Daily";
  return null;
}

export function deriveCategoryTags(raw: RawPromoRecord): PromoCategoryTag[] {
  const tags = new Set<PromoCategoryTag>();
  const cats = new Set(raw.categories);
  const text = `${raw.promo} ${raw.summary}`.toLowerCase();

  if (cats.has("Dining")) tags.add("dining");
  if (cats.has("Travel & Leisure")) tags.add("travel");
  if (cats.has("Installments & Financing")) tags.add("installment");
  if (cats.has("Shopping")) tags.add("shopping");
  if (cats.has("Welcome Gift")) tags.add("welcome-gift");
  if (cats.has("Online")) tags.add("online");
  if (cats.has("Health & Wellness")) tags.add("health-wellness");
  if (cats.has("Services")) tags.add("services");

  const has50Percent = /\b50%\s*(off|discount)\b|\bhalf[\s-]off\b/.test(text);
  const isDiningContext =
    cats.has("Dining") ||
    /\b(dining|dine|restaurant|buffet|bistro|cafe|food|lunch|dinner|brunch|kitchen|grill|steak|ramen|sushi|bar)\b/.test(text);
  const isNonDiningHotelRoomOnly =
    /\bbest available rates?\b|\broom rates?\b|\bovernight stay\b/.test(text) &&
    !/\b(dining|buffet|lunch|dinner|restaurant|f&b|food)\b/.test(text);

  if (has50Percent && isDiningContext && !isNonDiningHotelRoomOnly) {
    tags.add("50-off-dining");
    tags.add("dining");
  }

  if (/\b(cashback|cash back|rebate|spend anywhere)\b/.test(text)) {
    tags.add("cashback");
  }

  if (/\b(naffl|no annual fee for life|annual fee for life|free annual fee for life|lifetime of free annual fees)\b/.test(text)) {
    tags.add("naffl");
    tags.add("welcome-gift");
  }

  if (/\b(fuel|gasoline|petron|shell|caltex|seaoil|unioil|gas station)\b/.test(text)) {
    tags.add("fuel");
  }

  return [...tags];
}

function matchesTermWithBoundary(haystack: string, rawTerm: string): boolean {
  const term = rawTerm.trim().toLowerCase();
  if (!term) return false;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i");
  return pattern.test(haystack);
}

export function deriveMerchantIds(raw: RawPromoRecord, categoryTags: PromoCategoryTag[]): string[] {
  const haystack = `${raw.promo} ${raw.summary} ${raw.offerUrl}`.toLowerCase();
  const isDining = categoryTags.includes("dining") || raw.categories.includes("Dining");
  const matched: string[] = [];

  for (const merchant of MERCHANTS) {
    if (merchant.require_dining_context && !isDining && !matchesTermWithBoundary(haystack, "buffet")) {
      continue;
    }
    if (merchant.exclude_terms?.some((term) => matchesTermWithBoundary(haystack, term))) {
      continue;
    }
    if (merchant.match_terms.some((term) => matchesTermWithBoundary(haystack, term))) {
      matched.push(merchant.id);
    }
  }

  return matched;
}

export function normalizePromoRecord(raw: RawPromoRecord, today: string): Promo | null {
  if (!raw.bank || !raw.promo) return null;
  if (isDebitOnly(raw.cardTypes || "")) return null;

  const bank = getBankByName(raw.bank);
  const bankId = bank?.id ?? raw.bank.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const override = raw.offerUrl ? FLAGSHIP_BY_URL.get(raw.offerUrl.trim()) : undefined;

  const rawStart = validCalendarDate(raw.startDate);
  const validEnd = validCalendarDate(raw.endDate);
  // Guard against year-rollover parser artifacts (e.g., "Nov 11 - Jan 31, 2027" parsed as startDate 2027-11-11 > endDate 2027-01-31).
  const start = rawStart && validEnd && rawStart > validEnd ? null : rawStart;
  if (start && start > today) {
    return null;
  }

  const { status, daysRemaining, isDateConfirmed } = computeLifecycleStatus(
    raw.endDate,
    today,
    raw.dateCheck,
  );

  const categoryTags = new Set(deriveCategoryTags(raw));
  override?.extra_category_tags?.forEach((t) => categoryTags.add(t));
  const tagList = [...categoryTags];

  const merchantIds = new Set(deriveMerchantIds(raw, tagList));
  override?.extra_merchant_ids?.forEach((m) => merchantIds.add(m));

  const parsedCards = raw.cardTypes
    ? raw.cardTypes
        .split(/\s*;\s*/)
        .map((c) => c.trim())
        .filter(Boolean)
    : [];

  const eligibleCards = override?.eligible_cards?.length
    ? override.eligible_cards
    : parsedCards.length
      ? parsedCards
      : [`Check official ${raw.bank} card eligibility`];

  const combinedText = `${raw.promo} ${raw.summary}`;
  const discountHeadline =
    override?.discount_headline ?? extractDiscountHeadline(raw.promo, raw.summary);
  const minSpend = override?.min_spend !== undefined ? override.min_spend : extractMinSpend(combinedText);
  const maxDiscount =
    override?.max_discount !== undefined ? override.max_discount : extractMaxDiscount(combinedText);
  const validDays = override?.valid_days ?? extractValidDays(combinedText);

  const mechanicsSummary = override?.mechanics_summary?.length
    ? override.mechanics_summary
    : raw.summary
      ? [raw.summary]
      : [`Review full ${raw.bank} mechanics, eligible cards, and exclusions on the official offer page.`];

  return {
    id: raw.id,
    has_detail_page: Boolean(override),
    slug: override?.slug ?? null,
    title: override?.title ?? raw.promo,
    bank_id: bankId,
    bank_name: bank?.name ?? raw.bank,
    merchant_ids: [...merchantIds],
    category_tags: tagList,
    raw_categories: raw.categories,
    eligible_cards: eligibleCards,
    discount_headline: discountHeadline,
    min_spend: minSpend,
    max_discount: maxDiscount,
    valid_from: start,
    valid_until: validCalendarDate(raw.endDate),
    valid_days: validDays,
    mechanics_summary: mechanicsSummary,
    full_mechanics_sections: override?.full_mechanics_sections,
    external_url: raw.offerUrl,
    image_url: raw.imageUrl,
    status,
    date_check: raw.dateCheck,
    is_date_confirmed: isDateConfirmed,
    days_remaining: daysRemaining,
    date_added: validCalendarDate(raw.dateAdded),
    last_verified_at: override?.last_verified_at ?? raw.checkedDate ?? meta.checkedAt,
    original_date_wording: raw.originalDateWording ?? "",
    is_featured: Boolean(override?.is_featured),
  };
}

export function getAllNormalizedPromos(
  today = manilaDate(),
  rawActive: RawPromoRecord[] = promosJson as RawPromoRecord[],
  rawExpired: RawPromoRecord[] = expiredPromosJson as RawPromoRecord[],
): Promo[] {
  const seen = new Set<string>();
  const normalized: Promo[] = [];

  for (const raw of [...rawActive, ...rawExpired]) {
    const key = raw.offerUrl || raw.id;
    if (seen.has(key)) continue;
    const item = normalizePromoRecord(raw, today);
    if (!item) continue;
    seen.add(key);
    normalized.push(item);
  }

  return normalized;
}

export function sortPromos(promos: Promo[], sortBy: "featured" | "ending_soon" | "newest" = "featured"): Promo[] {
  return [...promos].sort((a, b) => {
    if (sortBy === "featured") {
      const featDiff = Number(b.is_featured) - Number(a.is_featured);
      if (featDiff !== 0) return featDiff;
      const detailDiff = Number(b.has_detail_page) - Number(a.has_detail_page);
      if (detailDiff !== 0) return detailDiff;
      const confirmedDiff = Number(b.is_date_confirmed) - Number(a.is_date_confirmed);
      if (confirmedDiff !== 0) return confirmedDiff;
      const headlineDiff = Number(Boolean(b.discount_headline)) - Number(Boolean(a.discount_headline));
      if (headlineDiff !== 0) return headlineDiff;
      return (b.date_added ?? "").localeCompare(a.date_added ?? "") || (a.valid_until ?? "9999-12-31").localeCompare(b.valid_until ?? "9999-12-31");
    }

    if (sortBy === "ending_soon") {
      const aEnd = a.valid_until ?? "9999-12-31";
      const bEnd = b.valid_until ?? "9999-12-31";
      return aEnd.localeCompare(bEnd) || Number(b.is_featured) - Number(a.is_featured);
    }

    // newest
    return (b.date_added ?? "").localeCompare(a.date_added ?? "") || (a.valid_until ?? "9999-12-31").localeCompare(b.valid_until ?? "9999-12-31");
  });
}

export function getFlagshipPromos(today = manilaDate()): Promo[] {
  const all = getAllNormalizedPromos(today);
  const bySlug = new Map(all.filter((p) => p.has_detail_page && p.slug).map((p) => [p.slug!, p]));

  // Zero-404 rule: if a flagship promo drops out of the workbook completely after expiring,
  // still materialize it as expired so its URL stays live with the expired fallback banner.
  for (const def of FLAGSHIP_PROMOS) {
    if (!bySlug.has(def.slug)) {
      const bankName =
        def.bank_id === "bpi"
          ? "BPI"
          : def.bank_id === "bdo"
            ? "BDO"
            : def.bank_id === "rcbc"
              ? "RCBC"
              : def.bank_id === "security-bank"
                ? "Security Bank"
                : def.bank_id[0].toUpperCase() + def.bank_id.slice(1);
      bySlug.set(def.slug, {
        id: `flagship-${def.slug}`,
        has_detail_page: true,
        slug: def.slug,
        title: def.title ?? def.discount_headline,
        bank_id: def.bank_id,
        bank_name: bankName,
        merchant_ids: def.extra_merchant_ids ?? [],
        category_tags: def.extra_category_tags ?? [],
        raw_categories: [],
        eligible_cards: def.eligible_cards ?? [`${bankName} Credit Cards`],
        discount_headline: def.discount_headline,
        min_spend: def.min_spend ?? null,
        max_discount: def.max_discount ?? null,
        valid_from: null,
        valid_until: null,
        valid_days: def.valid_days ?? null,
        mechanics_summary: def.mechanics_summary,
        full_mechanics_sections: def.full_mechanics_sections,
        external_url: def.match_external_url,
        image_url: "",
        status: "expired",
        date_check: "Past listed end",
        is_date_confirmed: true,
        days_remaining: -1,
        date_added: null,
        last_verified_at: def.last_verified_at ?? meta.checkedAt,
        original_date_wording: "",
        is_featured: Boolean(def.is_featured),
      });
    }
  }

  return [...bySlug.values()];
}

export function getFlagshipPromoBySlug(slug: string, today = manilaDate()): Promo | undefined {
  if (!FLAGSHIP_BY_SLUG.has(slug)) return undefined;
  return getFlagshipPromos(today).find((p) => p.slug === slug);
}

export function getAcquisitionOffers(
  offerTypes?: AcquisitionOfferType[],
  today = manilaDate(),
): AcquisitionOffer[] {
  const imageByUrl = new Map<string, string>();
  for (const raw of [
    ...(promosJson as RawPromoRecord[]),
    ...(expiredPromosJson as RawPromoRecord[]),
  ]) {
    if (raw.offerUrl && raw.imageUrl && !imageByUrl.has(raw.offerUrl.trim())) {
      imageByUrl.set(raw.offerUrl.trim(), raw.imageUrl);
    }
  }

  return CURATED_ACQUISITION_OFFERS.filter(
    (item) => !offerTypes || offerTypes.includes(item.offer_type),
  ).map((item) => {
    const { status } = computeLifecycleStatus(item.valid_until, today);
    const image_url = item.image_url ?? imageByUrl.get(item.apply_url.trim()) ?? "";
    return { ...item, image_url, status };
  });
}

export function isAirportLoungePromo(promo: Promo): boolean {
  const text = `${promo.title} ${promo.mechanics_summary.join(" ")}`.toLowerCase();
  if (/\b(skin lounge|lobby lounge|vfs global|spa lounge|beauty lounge)\b/.test(text)) {
    return false;
  }
  return /\b(airport lounge|pagss|marhaba|priority pass|dragonpass|loungekey|naia.*lounge|lounge.*naia|plaza premium)\b/.test(
    text,
  );
}
