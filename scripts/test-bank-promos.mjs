import assert from "node:assert/strict";
import test from "node:test";
import meta from "../app/data/meta.json" with { type: "json" };
import clientPromos from "../app/data/promos-client.json" with { type: "json" };
import { bankGuideForSlug, bankGuides, bankPagePath, legacyBankPagePath } from "../app/lib/bank-guide.ts";
import { categoryGuideForSlug, categoryGuides } from "../app/lib/category-guide.ts";
import { bankDirectoryUrl, bankPromosForPage, currentPromosForPage, manilaDate, promoStatus, selectCategoryPromos } from "../app/lib/bank-promos.ts";
import { computeLifecycleStatus, getAcquisitionOffers, getAllNormalizedPromos, getFlagshipPromoBySlug, getFlagshipPromos, getPromoById } from "../app/lib/promos-engine.ts";
import { buildPromoShareDescription, promoSharePath, promoShareUrl, resolvePromoOgImage } from "../app/lib/promo-share.ts";
import {
  extractDiscountHeadline,
  extractMinSpend,
  extractRegistrationSignal,
  formatCompactCardTypes,
} from "../app/lib/promo-highlights.ts";
import { ALL_HUBS, hubForSlug, promosForHub } from "../app/lib/hubs.ts";
import { buildDining50ComparisonRows } from "../app/lib/dining-comparison.ts";
import { FLAGSHIP_PROMOS } from "../app/data/flagship-promos.ts";

const today = "2026-09-22";
const promo = {
  id: "one", bank: "BDO", promo: "Test offer", summary: "", categories: ["Dining"],
  startDate: null, endDate: today, dateCheck: "End date not passed", cardTypes: "Credit cards",
  offerUrl: "https://www.deals.bdo.com.ph/deal-welcome/1", imageUrl: "", dateAdded: "2026-09-20",
};

test("expiry is inclusive; past and upcoming offers are excluded", () => {
  assert.equal(promoStatus(promo, today), "current");
  assert.equal(promoStatus({ ...promo, endDate: "2026-09-21" }, today), "expired");
  assert.equal(promoStatus({ ...promo, startDate: "2026-09-23", endDate: "2026-10-01" }, today), "upcoming");
  assert.equal(bankPromosForPage([{ ...promo, endDate: "2026-09-21" }], "BDO", today).length, 0);
  assert.equal(bankPromosForPage([{ ...promo, startDate: "2026-09-23", endDate: "2026-10-01" }], "BDO", today).length, 0);
});

test("uncertain and invalid dates are never presented as confirmed dates", () => {
  for (const endDate of [null, "not-a-date", "2026-02-30"]) {
    assert.equal(promoStatus({ ...promo, endDate }, today), "check");
  }
  assert.equal(promoStatus({ ...promo, dateCheck: "Check dates" }, today), "check");
  assert.equal(bankPromosForPage([{ ...promo, endDate: null }], "BDO", today).length, 1);
});

test("calendar dates follow Philippine time across the UTC day boundary", () => {
  assert.equal(manilaDate(new Date("2026-09-21T16:00:00Z")), today);
  assert.equal(manilaDate(new Date("2026-09-22T15:59:59Z")), today);
});

test("bank selection excludes debit-only records and duplicate source URLs", () => {
  const results = bankPromosForPage([
    promo, { ...promo, id: "duplicate" }, { ...promo, bank: "BPI" },
    { ...promo, id: "debit", offerUrl: "https://www.deals.bdo.com.ph/deal-welcome/2", cardTypes: "Debit cards" },
    { ...promo, id: "mixed", offerUrl: "https://www.deals.bdo.com.ph/deal-welcome/3", cardTypes: "Credit cards; Debit cards" },
    { ...promo, id: "named-card", offerUrl: "https://www.deals.bdo.com.ph/deal-welcome/4", cardTypes: "Visa Signature" },
    { ...promo, id: "unknown-card", offerUrl: "https://www.deals.bdo.com.ph/deal-welcome/5", cardTypes: "" },
  ], "BDO", today);
  assert.deepEqual(results.map((p) => p.id).sort(), ["mixed", "named-card", "one", "unknown-card"]);
});

test("category counts can overlap while cards do not repeat; empty categories disappear", () => {
  const sections = selectCategoryPromos([
    { ...promo, categories: ["Dining", "Shopping"] },
    { ...promo, id: "two", offerUrl: "https://www.deals.bdo.com.ph/deal-welcome/2", categories: ["Shopping"] },
  ], [{ category: "Dining" }, { category: "Shopping" }, { category: "Travel" }]);
  assert.deepEqual(sections.map((s) => s.count), [1, 2]);
  assert.deepEqual(sections.flatMap((s) => s.cards.map((p) => p.id)), ["one", "two"]);
  assert.equal(selectCategoryPromos([], [{ category: "Dining" }]).length, 0);
});

test("view-all links preserve both directory filters in a non-crawlable hash", () => {
  const link = new URL(bankDirectoryUrl("BDO", "Installments & Financing"), "https://www.creditcardpromos.ph");
  assert.equal(link.pathname, "/");
  assert.equal(link.search, "");
  const hashParams = new URLSearchParams(link.hash.slice(1));
  assert.equal(hashParams.get("bank"), "BDO");
  assert.equal(hashParams.get("category"), "Installments & Financing");
});

test("every directory bank has a canonical hub path and legacy redirect path", () => {
  assert.deepEqual(bankGuides.map((guide) => guide.bank), meta.banks);
  for (const bank of meta.banks) {
    const path = bankPagePath(bank);
    const slug = path.slice(1);
    assert.equal(bankGuideForSlug(slug)?.bank, bank);
    assert.match(path, new RegExp(`^/[a-z0-9-]+-credit-card-promos$`));
    assert.match(legacyBankPagePath(bank), new RegExp(`^/[a-z0-9-]+-credit-card-promos-philippines$`));
  }
});

test("category landing pages have stable slugs and useful content", () => {
  assert.deepEqual(categoryGuides.map((guide) => guide.category), ["Travel & Leisure", "Dining", "Installments & Financing", "Shopping"]);
  for (const guide of categoryGuides) {
    assert.match(guide.path, /^\/[a-z0-9-]+-credit-card-promos-philippines$/);
    assert.equal(categoryGuideForSlug(guide.slug)?.category, guide.category);
    assert.ok(guide.intro.length > 100);
    assert.equal(guide.checklist.length, 4);
    assert.equal(guide.questions.length, 3);
  }
  assert.ok(currentPromosForPage([{ ...promo, categories: ["Dining"] }], today).length > 0);
});

test("all 48 evergreen hubs resolve cleanly without months or years in slugs and exclude HSBC", () => {
  assert.equal(ALL_HUBS.length, 48);
  assert.equal(hubForSlug("hsbc-credit-card-promos"), undefined);
  for (const hub of ALL_HUBS) {
    assert.equal(hubForSlug(hub.slug)?.id, hub.id);
    assert.doesNotMatch(hub.slug, /\b(202\d|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i);
    assert.ok(hub.faqs.length >= 3);
    assert.ok(hub.crossLinks.length >= 5);
  }

  const all = getAllNormalizedPromos("2026-12-27");
  for (const slug of [
    "bpi-dining-credit-card-promos",
    "bdo-dining-credit-card-promos",
    "metrobank-dining-credit-card-promos",
    "rcbc-dining-credit-card-promos",
    "eastwest-dining-credit-card-promos",
    "unionbank-dining-credit-card-promos",
    "bpi-travel-credit-card-promos",
    "bdo-travel-credit-card-promos",
    "metrobank-travel-credit-card-promos",
    "rcbc-travel-credit-card-promos",
    "eastwest-travel-credit-card-promos",
    "unionbank-travel-credit-card-promos",
    "security-bank-travel-credit-card-promos",
    "bpi-installment-credit-card-promos",
    "bdo-installment-credit-card-promos",
    "metrobank-installment-credit-card-promos",
    "eastwest-installment-credit-card-promos",
    "security-bank-installment-credit-card-promos",
  ]) {
    const hub = hubForSlug(slug);
    assert.ok(hub, `missing hub ${slug}`);
    const { active } = promosForHub(hub, all);
    assert.ok(active.length >= 15, `${slug} expected >= 15 active promos, got ${active.length}`);
  }
  for (const slug of [
    "bpi-naffl-credit-card-promo",
    "metrobank-naffl-credit-card-promo",
    "rcbc-naffl-credit-card-promo",
    "unionbank-naffl-credit-card-promo",
    "bdo-naffl-credit-card-promo",
    "rcbc-installment-credit-card-promos",
    "grocery-supermarket-credit-card-promos-ph",
    "gas-station-credit-card-promos-ph",
  ]) {
    const hub = hubForSlug(slug);
    assert.ok(hub, `missing hub ${slug}`);
    const { active } = promosForHub(hub, all);
    if (slug === "grocery-supermarket-credit-card-promos-ph" || slug === "gas-station-credit-card-promos-ph") {
      assert.ok(active.length >= 5, `${slug} expected >= 5 active promos, got ${active.length}`);
    }
  }
});

test("PHT lifecycle transitions follow active (>7d), ending_soon (0-7d), and expired (<today)", () => {
  assert.equal(computeLifecycleStatus("2026-09-30", today).status, "active");
  assert.equal(computeLifecycleStatus("2026-09-29", today).status, "ending_soon");
  assert.equal(computeLifecycleStatus("2026-09-22", today).status, "ending_soon");
  assert.equal(computeLifecycleStatus("2026-09-21", today).status, "expired");
});

test("hybrid promo model defaults has_detail_page=false and opts in only flagship promos", () => {
  const all = getAllNormalizedPromos("2026-12-12");
  const flagship = getFlagshipPromos("2026-12-12");
  const detailCount = all.filter((p) => p.has_detail_page).length;
  assert.equal(detailCount, FLAGSHIP_PROMOS.length);
  assert.equal(flagship.length, FLAGSHIP_PROMOS.length);
  assert.ok(all.filter((p) => !p.has_detail_page).length > 1000);
  for (const def of FLAGSHIP_PROMOS) {
    const resolved = getFlagshipPromoBySlug(def.slug, "2026-12-12");
    assert.equal(resolved?.has_detail_page, true);
    assert.equal(resolved?.slug, def.slug);
  }
  const bpiHub = hubForSlug("bpi-credit-card-promos");
  const { active } = promosForHub(bpiHub, all);
  assert.ok(active.length > 50);
});

test("promo highlight extractors surface discounts, registration flags, and compact card types", () => {
  assert.equal(extractDiscountHeadline("Up to 24 months FlexipayZero at Lazada", ""), "0% up to 24 mos");
  assert.equal(extractDiscountHeadline("Shopee: 12.12 Sale Promo", "Get up to PHP 8,000 off"), "Up to ₱8,000 OFF");
  assert.equal(extractDiscountHeadline("Save Php 200 at WalterMart.com", ""), "₱200 OFF");
  assert.equal(extractDiscountHeadline("Visa Holiday Shop Anywhere", "Grab up to PHP 10,500 worth of free eGCs"), "Up to ₱10,500 eGC");
  assert.equal(extractMinSpend("minimum FlexipayZero spend of PHP 10,000"), "₱10,000");

  assert.equal(
    extractRegistrationSignal("Visa Holiday Shop Anywhere", "Grab eGCs when you register and Shop Anywhere")?.kind,
    "required",
  );
  assert.equal(
    extractRegistrationSignal("65% OFF at Photobook", "with promo code EWBPERKSPB on checkout")?.label,
    "Code: EWBPERKSPB",
  );
  assert.equal(
    extractRegistrationSignal("Spend Anywhere Promo", "Earn up to ₱8,000 cashback this holiday")?.kind,
    "check",
  );
  assert.equal(
    extractRegistrationSignal("Dining Promo", "Enjoy 20% off with no registration required"),
    null,
  );

  assert.equal(formatCompactCardTypes("Titanium Mastercard; Platinum Mastercard; World Mastercard"), "Titanium Mastercard, Platinum Mastercard +1 more");
  assert.equal(formatCompactCardTypes(""), null);
});

test("exported promos fix misclassified categories and expose cardTypes to client bundle", () => {
  assert.ok(clientPromos.some((p) => typeof p.cardTypes === "string" && p.cardTypes.length > 0));
  const cafe1228 = clientPromos.find((p) => p.promo.includes("Cafe 1228"));
  assert.ok(cafe1228?.categories.includes("Dining"));
  assert.ok(!cafe1228?.categories.includes("Health & Wellness"));

  const jalYoga = clientPromos.find((p) => p.bank === "BPI" && p.promo.includes("Jal Yoga"));
  assert.ok(jalYoga?.categories.includes("Health & Wellness"));
  assert.ok(!jalYoga?.categories.includes("Shopping"));

  const smithGrill = clientPromos.find((p) => p.promo.includes("Smith & Wollensky Grill"));
  assert.ok(smithGrill?.categories.includes("Dining"));
  assert.ok(!smithGrill?.categories.includes("Installments & Financing"));
});

test("50% off dining comparison table selects bank-diverse, real-term rows without placeholders", () => {
  const all = getAllNormalizedPromos("2026-12-27");
  const hub = hubForSlug("50-off-dining-credit-card-promos");
  assert.ok(hub);
  const { active } = promosForHub(hub, all);
  const rows = buildDining50ComparisonRows(active, 8);

  assert.equal(rows.length, 8);
  const distinctBanks = new Set(rows.map((r) => r.bankName));
  assert.ok(distinctBanks.size >= 6, `expected >= 6 distinct banks, got ${distinctBanks.size}`);
  for (const row of rows) {
    assert.ok(row.offerTitle.length > 0);
    assert.doesNotMatch(row.eligibleCards, /check official|check offer page|see official terms/i);
    assert.doesNotMatch(row.keyTerms, /see official terms/i);
    assert.doesNotMatch(row.deadline, /check official dates/i);
    assert.ok(row.internalHref || row.externalUrl);
  }
  assert.ok(rows.some((r) => r.internalHref === "/promos/bpi-spectrum-fairmont-makati-50-off"));
});

test("promo share helpers generate canonical paths, OG images, and lookup by id", () => {
  assert.equal(promoSharePath({ id: "abc123", slug: "bpi-promo", hasDetailPage: true }), "/promos/bpi-promo");
  assert.equal(promoSharePath({ id: "abc123", slug: null, hasDetailPage: false }), "/p/abc123");
  assert.equal(promoShareUrl("/p/abc123"), "https://www.creditcardpromos.ph/p/abc123");
  assert.equal(promoShareUrl("/p/abc123", "http://localhost:3000/"), "http://localhost:3000/p/abc123");
  assert.equal(resolvePromoOgImage("/promo-images/bpi/test.jpg"), "https://www.creditcardpromos.ph/promo-images/bpi/test.jpg");
  assert.equal(resolvePromoOgImage("https://example.com/a.jpg"), "https://example.com/a.jpg");
  assert.equal(resolvePromoOgImage(""), null);

  const desc = buildPromoShareDescription({
    bankName: "BPI",
    title: "Cafe 1228 Promo",
    summary: "Enjoy 50% off with your BPI Card.",
    validUntil: "2027-01-31",
    isDateConfirmed: true,
    isExpired: false,
  });
  assert.match(desc, /50% off/);
  assert.match(desc, /Valid until Jan 31, 2027/);

  const firstPromo = clientPromos[0];
  const resolved = getPromoById(firstPromo.id, "2026-12-12");
  assert.equal(resolved?.id, firstPromo.id);
  assert.equal(resolved?.bank_name, firstPromo.bank);
  assert.equal(getPromoById("nonexistent-promo-id", "2026-12-12"), undefined);

  const offers = getAcquisitionOffers(undefined, "2026-12-12");
  assert.ok(offers.length > 0);
  assert.ok(offers.every((offer) => Boolean(offer.share_path)));
});
