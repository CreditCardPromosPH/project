import type { FlagshipPromoOverride } from "../lib/schema";

/**
 * Opt-in flagship promos (`has_detail_page = true`).
 * Keyed by `match_external_url` so weekly workbook refreshes never wipe editorial
 * breakdowns. Only add high-value NAFFL, spend-anywhere cashback, or major 50% off
 * campaigns here; all other promos remain hub-only cards linking directly to the bank.
 */
export const FLAGSHIP_PROMOS: FlagshipPromoOverride[] = [
  {
    slug: "rcbc-spend-anywhere-cashback-2026",
    match_external_url: "https://rcbccredit.com/promos/spendanywhere-H2026",
    bank_id: "rcbc",
    discount_headline: "Up to ₱28,000 Cashback",
    eligible_cards: ["Eligible RCBC Credit Cards (check official list)"],
    min_spend: "Tiered spend (see official RCBC mechanics)",
    max_discount: "₱28,000",
    valid_days: "Daily during promo period",
    extra_category_tags: ["cashback", "installment", "travel", "shopping"],
    mechanics_summary: [
      "Earn up to ₱28,000 cashback across domestic straight, 0% installment, and overseas spend anywhere.",
      "Registration is typically required before or during the promo period via RCBC's official registration link or SMS.",
      "Confirm your card's exact spend tiers, minimum single-receipt rules, and cashback crediting dates on RCBC's promo page.",
    ],
    full_mechanics_sections: [
      {
        heading: "Promo Overview",
        paragraphs: [
          "RCBC's Spend Anywhere cashback campaign rewards accumulated spending across domestic straight transactions, installment purchases, and overseas spend during the holiday promo window.",
          "Because spend thresholds and cashback caps vary by card tier and transaction type, always review the full official RCBC mechanics table before planning large purchases.",
        ],
      },
      {
        heading: "What to Check Before Spending",
        bullets: [
          "Registration requirement: Confirm whether you must register via the official RCBC portal or SMS with your unique code before transactions count.",
          "Spend categories: Check how domestic straight, installment, and overseas spend are tracked separately or combined.",
          "Minimum transaction size: Verify if a minimum single-receipt spend applies per qualifying transaction.",
          "Excluded transactions: Cash advances, balance transfers, quasi-cash, casino/gaming, and utility or government payments are commonly excluded—verify the official exclusion list.",
        ],
      },
      {
        heading: "How to Participate",
        bullets: [
          "Open the official RCBC promo page using the button above and verify your exact card product is included.",
          "Complete the required promo registration and keep your confirmation message or reference number.",
          "Track your qualifying straight, installment, and overseas spend within the promo period.",
          "Check the official cashback crediting schedule and statement posting window.",
        ],
      },
    ],
    is_featured: true,
  },
  {
    slug: "metrobank-mastercard-naffl-welcome-gift-2026",
    match_external_url: "https://www.metrobank.com.ph/promos/mastercard-welcome-gift-2026",
    bank_id: "metrobank",
    discount_headline: "NAFFL (Lifetime Free Annual Fee)",
    eligible_cards: ["Metrobank Titanium Mastercard"],
    min_spend: "Check qualifying spend on official Metrobank page",
    max_discount: "Annual Fee Waived for Life",
    valid_days: "Application & spend window applies",
    extra_category_tags: ["naffl", "welcome-gift"],
    mechanics_summary: [
      "Limited-time welcome offer granting Lifetime Free Annual Fees for eligible new Metrobank Mastercard cardholders.",
      "Requires approval within the promo window and meeting the qualifying spend requirement within the specified spend period.",
      "Check new-to-bank definitions, excluded transactions, and SMS/portal confirmation rules on Metrobank's official promo page.",
    ],
    full_mechanics_sections: [
      {
        heading: "Promo Overview",
        paragraphs: [
          "Metrobank's Mastercard Welcome Gift 2026 campaign lets eligible new principal applicants lock in No Annual Fee for Life (NAFFL) on qualifying Metrobank Mastercard credit cards once the promo spend requirement is met.",
          "Always verify the exact application deadline, approval cutoff, and qualifying spend window directly on Metrobank's official promo page before applying.",
        ],
      },
      {
        heading: "Key Eligibility Checks",
        bullets: [
          "New-to-bank rule: Confirm Metrobank's lookback period for prior or existing principal Metrobank credit cardholders.",
          "Qualifying card: Confirm whether only Titanium Mastercard or additional Metrobank Mastercard variants are included.",
          "Qualifying spend: Check which retail, online, or installment transactions count and which transactions (e.g., PayNow, Cash2Go, balance transfers) are excluded.",
          "Tagging confirmation: Watch for Metrobank's SMS or email confirmation once you complete the required spend.",
        ],
      },
    ],
    is_featured: true,
  },
  {
    slug: "bpi-double-rewards-naffl-promo",
    match_external_url: "https://www.bpi.com.ph/personal/rewards-and-promotions/promos/double-rewards-promo",
    bank_id: "bpi",
    discount_headline: "NAFFL + Bonus eGCs",
    eligible_cards: ["Eligible BPI Credit Cards"],
    min_spend: "Multi-tier spend (see official BPI terms)",
    max_discount: "NAFFL + Bonus eGCs",
    valid_days: "Application, activation & spend period applies",
    extra_category_tags: ["naffl", "welcome-gift"],
    mechanics_summary: [
      "Unlock No Annual Fee for Life and bonus eGCs by activating your new BPI credit card and completing qualifying spend tiers.",
      "Check exact eligible BPI card tiers, application dates, and registration steps on BPI's official promo page.",
      "Verify whether existing or recently cancelled BPI cardholders are excluded before applying.",
    ],
    full_mechanics_sections: [
      {
        heading: "Promo Overview",
        paragraphs: [
          "BPI's Double Rewards Promo combines No Annual Fee for Life (NAFFL) eligibility with bonus eGC rewards for qualifying new BPI credit cardholders who activate their card and hit the required spend milestones.",
          "Because BPI sets separate spend targets per card tier, confirm the exact tier table and redemption portal steps on BPI's official page.",
        ],
      },
      {
        heading: "Checklist Before Applying",
        bullets: [
          "Confirm your target BPI card product is listed in the official participating cards table.",
          "Verify BPI's definition of a new-to-bank principal applicant (including any cooling-off period for cancelled cards).",
          "Note the separate deadlines for application, card approval, card activation, qualifying spend, and eGC redemption.",
          "Check excluded transactions such as cash advances, balance conversions, and non-qualifying payments.",
        ],
      },
    ],
    is_featured: true,
  },
  {
    slug: "bpi-spectrum-fairmont-makati-50-off",
    match_external_url: "https://www.bpi.com.ph/personal/rewards-and-promotions/promos/spectrum-by-fairmont-makati-promo",
    bank_id: "bpi",
    discount_headline: "50% OFF Buffet",
    eligible_cards: ["BPI Credit & Debit Cards (confirm exact tiers on BPI page)"],
    min_spend: "Check min/max diner rules on official BPI page",
    max_discount: "Check official discount cap",
    valid_days: "Confirm valid meal periods & blackout dates",
    extra_category_tags: ["50-off-dining", "dining"],
    extra_merchant_ids: ["hotel-buffets"],
    mechanics_summary: [
      "Enjoy 50% off dining at Spectrum, Fairmont Makati using an eligible BPI Credit or Debit Card.",
      "Advance table reservations are strongly recommended; blackout dates and holiday exclusions commonly apply.",
      "Confirm eligible card tiers, minimum and maximum diners per table, and whether service charge/taxes are excluded.",
    ],
    full_mechanics_sections: [
      {
        heading: "Dining Deal Summary",
        paragraphs: [
          "Spectrum at Fairmont Makati is one of Metro Manila's flagship international hotel buffets. Eligible BPI cardholders can enjoy 50% off during the promo period, subject to participating meal periods and diner caps.",
        ],
      },
      {
        heading: "Before You Book a Table",
        bullets: [
          "Confirm whether the 50% discount applies to lunch, dinner, or weekend brunch—and whether Friday/Saturday/Sunday rates differ.",
          "Verify minimum and maximum guests per card per table (splitting bills to claim multiple discounts is normally disallowed).",
          "Check Senior Citizen / PWD discount stacking rules (statutory discounts generally cannot be combined with credit card promos).",
          "Reserve directly with Spectrum / Fairmont Makati and mention the BPI 50% off promo when booking.",
        ],
      },
    ],
    is_featured: true,
  },
  {
    slug: "bdo-elite-welcome-cashback-8000",
    match_external_url: "https://www.deals.bdo.com.ph/deal-welcome/196521",
    bank_id: "bdo",
    discount_headline: "₱8,000 Welcome Cashback",
    eligible_cards: ["Eligible BDO Elite Credit Cards"],
    min_spend: "Confirm spend requirement on BDO Deals",
    max_discount: "₱8,000 Cashback",
    valid_days: "Enrollment & spend window applies",
    extra_category_tags: ["welcome-gift", "cashback"],
    mechanics_summary: [
      "Get ₱8,000 Welcome Cashback with a newly approved eligible BDO Elite Credit Card.",
      "Confirm whether enrollment via BDO Deals / Promo ID is required and check the exact qualifying spend window.",
      "Review new-to-bank principal applicant rules and cashback posting dates on the official BDO Deals page.",
    ],
    full_mechanics_sections: [
      {
        heading: "Offer Overview",
        paragraphs: [
          "New BDO Elite credit cardholders can earn ₱8,000 in welcome cashback upon meeting the qualifying spend requirement during the promo period.",
          "BDO also runs a separate ₱5,000 Welcome Cashback offer for eligible Gold and Classic credit cards—verify which tier matches your approved card.",
        ],
      },
      {
        heading: "Important Mechanics to Verify",
        bullets: [
          "Eligible Elite card list: Confirm whether Platinum, World Elite, Visa Platinum, Amex Platinum, or JCB Platinum cards qualify.",
          "Enrollment step: BDO welcome cashback promos frequently require submitting your Promo ID via BDO's enrollment portal before the deadline.",
          "Qualifying transactions: Check whether installment transactions count by principal amount or monthly amortization, and review excluded merchant categories.",
        ],
      },
    ],
    is_featured: true,
  },
];

export const FLAGSHIP_BY_URL = new Map(
  FLAGSHIP_PROMOS.map((item) => [item.match_external_url.trim(), item]),
);

export const FLAGSHIP_BY_SLUG = new Map(
  FLAGSHIP_PROMOS.map((item) => [item.slug, item]),
);
