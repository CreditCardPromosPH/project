import { formatPromoDate } from "./bank-promos.ts";
import type { Promo } from "./schema.ts";

export type DiningComparisonRow = {
  id: string;
  bankName: string;
  offerTitle: string;
  eligibleCards: string;
  keyTerms: string;
  deadline: string;
  internalHref: string | null;
  externalUrl: string;
  trackTitle: string;
};

const BANK_PRIORITY = [
  "bpi",
  "bdo",
  "metrobank",
  "unionbank",
  "chinabank",
  "security-bank",
  "rcbc",
  "eastwest",
  "bankcom",
  "pnb",
  "bpi-family",
];

function stripLeadingBankName(title: string, bankName: string): string {
  const escaped = bankName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stripped = title.replace(new RegExp(`^${escaped}\\s+`, "i"), "").trim();
  return stripped || title;
}

function isRoomFirstOffer(promo: Promo): boolean {
  const text = `${promo.title} ${promo.mechanics_summary[0] ?? ""}`.toLowerCase();
  if (/\b50%\s*off\s+(?:on\s+)?(?:published\s+)?(?:room\s+rates?|rooms?|accommodations?|stays?)\b/.test(text)) {
    return true;
  }
  if (/\broom\s+rates?\b/.test(text) && !/\b50%\s*off\b[^.]*\b(dining|buffet|restaurant|food)\b/.test(text)) {
    return true;
  }
  return false;
}

function isPlaceholderCardLabel(label: string): boolean {
  const lower = label.trim().toLowerCase();
  return (
    !lower ||
    lower.startsWith("check official") ||
    lower.includes("check offer page") ||
    lower === "see official terms"
  );
}

export function formatDiningEligibleCards(promo: Promo): string {
  const cleaned = promo.eligible_cards
    .map((c) => c.trim())
    .filter((c) => !isPlaceholderCardLabel(c));

  if (cleaned.length === 0) {
    return `${promo.bank_name} credit cards`;
  }
  if (cleaned.length <= 2) {
    return cleaned.join(", ");
  }
  return `${cleaned.slice(0, 2).join(", ")} +${cleaned.length - 2} more`;
}

function truncateSentence(text: string, maxLen = 96): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  const cut = normalized.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > 45 ? cut.slice(0, lastSpace) : cut;
  return `${base.replace(/[,;:\-–—]+$/, "")}…`;
}

export function formatDiningKeyTerms(promo: Promo): string {
  const parts: string[] = [];
  if (promo.min_spend) parts.push(`Min. spend ${promo.min_spend}`);
  if (promo.max_discount) parts.push(`Max discount ${promo.max_discount}`);
  if (promo.valid_days) parts.push(promo.valid_days);

  if (parts.length > 0) {
    return parts.join(" · ");
  }

  const firstSummary = promo.mechanics_summary[0]?.trim() ?? "";
  if (firstSummary && !/^review full\b/i.test(firstSummary)) {
    return truncateSentence(firstSummary, 96);
  }

  return promo.discount_headline || "50% OFF dining";
}

function diningPromoScore(promo: Promo): number {
  let score = 0;
  if (promo.is_featured) score += 50;
  if (promo.has_detail_page) score += 35;
  if (promo.is_date_confirmed && promo.valid_until) score += 25;
  if (promo.min_spend) score += 12;
  if (promo.max_discount) score += 8;
  if (promo.valid_days) score += 6;
  if (/\b(buffet|restaurant|steak|bistro|cafe|kitchen|grill|house|dining)\b/i.test(promo.title)) {
    score += 10;
  }
  if (/\b(february|march|august)\s+metro\s+dining\b/i.test(promo.title)) {
    score -= 15;
  }
  if (isRoomFirstOffer(promo)) {
    score -= 60;
  }
  return score;
}

export function selectDining50ComparisonPromos(promos: Promo[], maxRows = 8): Promo[] {
  const nonExpired = promos.filter((p) => p.status !== "expired");
  const confirmedDining = nonExpired.filter(
    (p) => !isRoomFirstOffer(p) && p.is_date_confirmed && Boolean(p.valid_until),
  );
  const diningOnly = nonExpired.filter((p) => !isRoomFirstOffer(p));
  const pool =
    confirmedDining.length >= Math.min(maxRows, 4)
      ? confirmedDining
      : diningOnly.length >= Math.min(maxRows, 4)
        ? diningOnly
        : nonExpired;

  // Group by bank and sort each bank's offers by quality score, deduplicating near-identical titles.
  const byBank = new Map<string, Promo[]>();
  const sortedPool = [...pool].sort((a, b) => diningPromoScore(b) - diningPromoScore(a));

  for (const promo of sortedPool) {
    const bucket = byBank.get(promo.bank_id) ?? [];
    const normTitle = promo.title.trim().toLowerCase();
    if (bucket.some((existing) => existing.title.trim().toLowerCase() === normTitle)) {
      continue;
    }
    bucket.push(promo);
    byBank.set(promo.bank_id, bucket);
  }

  const orderedBankIds = [...byBank.keys()].sort((a, b) => {
    const idxA = BANK_PRIORITY.indexOf(a);
    const idxB = BANK_PRIORITY.indexOf(b);
    const rankA = idxA === -1 ? 999 : idxA;
    const rankB = idxB === -1 ? 999 : idxB;
    return rankA - rankB || a.localeCompare(b);
  });

  // Round-robin across banks so every major bank with an active 50% dining promo is represented.
  const selected: Promo[] = [];
  let round = 0;
  while (selected.length < maxRows) {
    let addedInRound = false;
    for (const bankId of orderedBankIds) {
      if (selected.length >= maxRows) break;
      const bucket = byBank.get(bankId);
      if (bucket && bucket[round]) {
        selected.push(bucket[round]);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return selected;
}

export function buildDining50ComparisonRows(promos: Promo[], maxRows = 8): DiningComparisonRow[] {
  return selectDining50ComparisonPromos(promos, maxRows).map((promo) => ({
    id: promo.id,
    bankName: promo.bank_name,
    offerTitle: stripLeadingBankName(promo.title, promo.bank_name),
    eligibleCards: formatDiningEligibleCards(promo),
    keyTerms: formatDiningKeyTerms(promo),
    deadline:
      promo.is_date_confirmed && promo.valid_until
        ? formatPromoDate(promo.valid_until, promo.bank_name)
        : "Check official dates",
    internalHref: promo.has_detail_page && promo.slug ? `/promos/${promo.slug}` : null,
    externalUrl: promo.external_url?.trim() ?? "",
    trackTitle: promo.title,
  }));
}
