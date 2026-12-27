import { BANKS } from "../data/banks.ts";
import { MERCHANTS } from "../data/merchants.ts";
import { isAirportLoungePromo, sortPromos } from "./promos-engine.ts";
import type { Bank, HubDefinition, Merchant, Promo } from "./schema.ts";

export function manilaMonthYear(now = new Date()): string {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    month: "long",
    year: "numeric",
  }).format(now);
}

function yearFromMonthYear(monthYear: string): string {
  const match = monthYear.match(/\b(\d{4})\b/);
  return match ? match[1] : String(new Date().getFullYear());
}

const TIER1_CROSS_LINKS = [
  { label: "No Annual Fee for Life (NAFFL) Cards", href: "/no-annual-fee-for-life-credit-cards-ph" },
  { label: "Credit Card Welcome Gifts PH", href: "/credit-card-welcome-gifts-ph" },
  { label: "50% Off Dining Credit Card Promos", href: "/50-off-dining-credit-card-promos" },
  { label: "Credit Card Cashback Promos PH", href: "/credit-card-cashback-promos-ph" },
  { label: "Free Airport Lounge Access Cards", href: "/free-airport-lounge-access-credit-cards-ph" },
  { label: "Grocery & Supermarket Promos PH", href: "/grocery-supermarket-credit-card-promos-ph" },
  { label: "Gas & Fuel Credit Card Promos PH", href: "/gas-station-credit-card-promos-ph" },
];

const MAJOR_BANK_LINKS = BANKS.filter((b) => b.is_major_tier2).map((b) => ({
  label: `${b.name} Credit Card Promos`,
  href: b.hub_path,
}));

const TIER3_MERCHANT_LINKS = MERCHANTS.map((m) => ({
  label: `${m.short_name} Promos`,
  href: m.hub_path,
}));

const BANK_DINING_IDS = ["bpi", "bdo", "metrobank", "rcbc", "eastwest", "unionbank"] as const;
const BANK_NAFFL_IDS = ["bpi", "metrobank", "rcbc", "unionbank", "bdo"] as const;
const BANK_TRAVEL_IDS = ["bpi", "bdo", "metrobank", "rcbc", "eastwest", "unionbank", "security-bank"] as const;
const BANK_INSTALLMENT_IDS = ["bpi", "bdo", "metrobank", "rcbc", "eastwest", "security-bank"] as const;

const BANK_DINING_SET = new Set<string>(BANK_DINING_IDS);
const BANK_NAFFL_SET = new Set<string>(BANK_NAFFL_IDS);
const BANK_TRAVEL_SET = new Set<string>(BANK_TRAVEL_IDS);
const BANK_INSTALLMENT_SET = new Set<string>(BANK_INSTALLMENT_IDS);

function bankDiningPath(bank: Bank) {
  return `/${bank.slug}-dining-credit-card-promos`;
}

function bankNafflPath(bank: Bank) {
  return `/${bank.slug}-naffl-credit-card-promo`;
}

function bankTravelPath(bank: Bank) {
  return `/${bank.slug}-travel-credit-card-promos`;
}

function bankInstallmentPath(bank: Bank) {
  return `/${bank.slug}-installment-credit-card-promos`;
}

function bankSubNavFor(bank: Bank) {
  const hasDining = BANK_DINING_SET.has(bank.id);
  const hasTravel = BANK_TRAVEL_SET.has(bank.id);
  const hasInstallment = BANK_INSTALLMENT_SET.has(bank.id);
  const hasNaffl = BANK_NAFFL_SET.has(bank.id);
  if (!hasDining && !hasTravel && !hasInstallment && !hasNaffl) return undefined;
  return [
    { label: `All ${bank.short_name} Promos`, href: bank.hub_path },
    ...(hasDining ? [{ label: `${bank.short_name} Dining`, href: bankDiningPath(bank) }] : []),
    ...(hasTravel ? [{ label: `${bank.short_name} Travel`, href: bankTravelPath(bank) }] : []),
    ...(hasInstallment ? [{ label: `${bank.short_name} 0% Installment`, href: bankInstallmentPath(bank) }] : []),
    ...(hasNaffl ? [{ label: `${bank.short_name} NAFFL`, href: bankNafflPath(bank) }] : []),
  ];
}

const BANK_DINING_LINKS = BANKS.filter((b) => BANK_DINING_SET.has(b.id)).map((b) => ({
  label: `${b.short_name} Dining Promos`,
  href: bankDiningPath(b),
}));

const BANK_NAFFL_LINKS = BANKS.filter((b) => BANK_NAFFL_SET.has(b.id)).map((b) => ({
  label: `${b.short_name} NAFFL Promo`,
  href: bankNafflPath(b),
}));

const BANK_TRAVEL_LINKS = BANKS.filter((b) => BANK_TRAVEL_SET.has(b.id)).map((b) => ({
  label: `${b.short_name} Travel Promos`,
  href: bankTravelPath(b),
}));

const BANK_INSTALLMENT_LINKS = BANKS.filter((b) => BANK_INSTALLMENT_SET.has(b.id)).map((b) => ({
  label: `${b.short_name} 0% Installment Promos`,
  href: bankInstallmentPath(b),
}));

function isGroceryPromo(promo: Promo): boolean {
  const text = `${promo.title} ${promo.mechanics_summary.join(" ")}`.toLowerCase();
  return /\b(grocery|groceries|supermarket|supermarkets|s&r|landers|waltermart|puregold|hypermarket|shopwise|allday|marketplace)\b/.test(
    text,
  );
}

function isFuelPromo(promo: Promo): boolean {
  if (promo.category_tags.includes("fuel")) return true;
  const text = `${promo.title} ${promo.mechanics_summary.join(" ")}`.toLowerCase();
  return /\b(fuel|gasoline|petron|shell|caltex|seaoil|unioil|aramco|gas station)\b/.test(text);
}

const TIER1_HUBS: HubDefinition[] = [
  {
    id: "naffl",
    tier: "tier1",
    slug: "no-annual-fee-for-life-credit-cards-ph",
    path: "/no-annual-fee-for-life-credit-cards-ph",
    kicker: "Acquisition & NAFFL hub",
    shortTitle: "No Annual Fee for Life (NAFFL) Credit Cards PH",
    seoTitleTemplate: (my) => `NAFFL Credit Cards Philippines ${yearFromMonthYear(my)}: No Annual Fee for Life`,
    h1Template: (my) => `No Annual Fee for Life (NAFFL) Credit Cards PH (${my})`,
    description:
      "Compare current No Annual Fee for Life (NAFFL) credit card promos in the Philippines across BPI, Metrobank, RCBC, UnionBank, and BankCom. Check spend rules and official terms.",
    intro:
      "Track active No Annual Fee for Life (NAFFL) credit card acquisition promos from Philippine banks. Compare eligible cards, qualifying spend windows, and new-to-bank definitions before applying through official bank links.",
    showBankFilter: true,
    showCategoryFilter: false,
    acquisitionOfferTypes: ["naffl"],
    faqs: [
      {
        question: "What does No Annual Fee for Life (NAFFL) mean in the Philippines?",
        answer:
          "NAFFL means the bank waives the annual membership fee permanently once you meet the promo's approval and qualifying spend requirements. Unlike conditional annual fee waivers, you do not need to hit an annual spend target every year after qualifying.",
      },
      {
        question: "Who qualifies as a new-to-bank credit card applicant?",
        answer:
          "Most Philippine banks restrict NAFFL promos to new-to-bank principal applicants who do not hold an existing principal credit card from that bank—and often exclude applicants who cancelled a card within the past 6 to 12 months. Always confirm the exact lookback window in the bank's terms.",
      },
      {
        question: "Do supplementary cards or installments count toward the NAFFL spend requirement?",
        answer:
          "It varies by bank. Some banks count supplementary card spend and the principal amount of merchant installments, while others exclude cash advances, balance transfers, quasi-cash, and utility bills. Check the official exclusion list before spending.",
      },
      {
        question: "How do I confirm my card is tagged as NAFFL?",
        answer:
          "Banks typically send an SMS or email confirmation 30 to 60 days after you complete the qualifying spend. Keep screenshots of the promo mechanics and call bank support if you do not receive confirmation within the stated period.",
      },
    ],
    crossLinks: [
      ...BANK_NAFFL_LINKS,
      ...TIER1_CROSS_LINKS.filter((l) => l.href !== "/no-annual-fee-for-life-credit-cards-ph"),
      ...MAJOR_BANK_LINKS,
    ],
  },
  {
    id: "welcome-gifts",
    tier: "tier1",
    slug: "credit-card-welcome-gifts-ph",
    path: "/credit-card-welcome-gifts-ph",
    kicker: "Sign-up & welcome rewards hub",
    shortTitle: "Credit Card Welcome Gifts PH",
    seoTitleTemplate: (my) => `Credit Card Welcome Gifts PH (${my}) — Cashback, eGCs & Sign-Up Promos`,
    h1Template: (my) => `Credit Card Welcome Gifts PH (${my})`,
    description:
      "Compare current Philippine credit card welcome gifts including up to ₱12,000 travel vouchers, ₱8,000 cashback, luggage, eGCs, and bonus points across PH banks.",
    intro:
      "Compare active Philippine credit card welcome gifts and sign-up cashback offers. Review eligible card tiers, qualifying spend requirements, and redemption steps before applying on official issuer pages.",
    showBankFilter: true,
    showCategoryFilter: false,
    acquisitionOfferTypes: ["welcome_gift", "cashback_welcome"],
    faqs: [
      {
        question: "Can I claim both a welcome gift and a NAFFL promo on the same card?",
        answer:
          "Usually no—unless the bank explicitly bundles them (such as BPI's Double Rewards Promo). Most Philippine banks require new applicants to choose one acquisition offer or automatically enroll them in whichever campaign matches their application channel.",
      },
      {
        question: "Do I need to register after getting approved to claim a welcome gift?",
        answer:
          "Often yes. Banks like BDO and RCBC frequently require entering a Promo ID or submitting a registration form within a set deadline after card approval. Check the official registration instructions as soon as your card arrives.",
      },
      {
        question: "When are welcome cashback or eGCs credited?",
        answer:
          "Crediting usually takes 30 to 60 banking days after the end of your spend period or promo cycle. Check whether the reward posts automatically as statement credit or must be claimed via an eGC portal before expiring.",
      },
    ],
    crossLinks: [
      ...TIER1_CROSS_LINKS.filter((l) => l.href !== "/credit-card-welcome-gifts-ph"),
      ...MAJOR_BANK_LINKS,
    ],
  },
  {
    id: "50-off-dining",
    tier: "tier1",
    slug: "50-off-dining-credit-card-promos",
    path: "/50-off-dining-credit-card-promos",
    kicker: "Flagship dining deals hub",
    shortTitle: "50% Off Dining Credit Card Promos PH",
    seoTitleTemplate: (my) => `50% Off Dining Credit Card Promos PH (${my}) — Restaurants & Buffets`,
    h1Template: (my) => `50% Off Dining Credit Card Promos (${my})`,
    description:
      "Find active 50% off dining and hotel buffet credit card promos in the Philippines across BPI, BDO, Metrobank, RCBC, EastWest, Security Bank, and UnionBank.",
    intro:
      "Scan active 50% off restaurant and hotel buffet promos from Philippine credit cards. Filter by bank, check minimum spend and discount caps, and verify reservation or blackout-date rules before dining.",
    showBankFilter: true,
    showCategoryFilter: false,
    faqs: [
      {
        question: "Can I combine a 50% off credit card dining promo with a Senior Citizen or PWD discount?",
        answer:
          "Under Philippine rules (DTI / Expanded Senior Citizens Act), establishments generally let you choose whichever discount gives the higher value—either the 50% credit card promo or the statutory Senior Citizen/PWD discount—not both stacked on the same item.",
      },
      {
        question: "Are service charges and VAT included in the 50% off dining discount?",
        answer:
          "Most 50% off restaurant and hotel buffet promos apply only to food (and sometimes select beverages) before VAT and service charge. Always check whether the service charge is computed on the pre-discount bill.",
      },
      {
        question: "Do supplementary credit cards qualify for 50% off dining promos?",
        answer:
          "Many Philippine bank dining promos include supplementary cards of the eligible card tier, though some restrict redemptions to one transaction per cardholder or per table per day. Confirm in the official bank mechanics.",
      },
      {
        question: "Is bill splitting allowed to bypass a maximum discount cap?",
        answer:
          "Almost all Philippine dining promos prohibit splitting a single table's bill into multiple receipts or cards to claim multiple discounts. Check the maximum discount cap and diner limit per card before ordering.",
      },
    ],
    crossLinks: [
      ...BANK_DINING_LINKS,
      { label: "Metro Manila Hotel Buffet Promos", href: "/hotel-buffet-credit-card-promos-manila" },
      { label: "Bistro Group Credit Card Promos", href: "/bistro-group-credit-card-promo" },
      { label: "Vikings Credit Card Promos", href: "/vikings-credit-card-promo" },
      { label: "All Dining Credit Card Promos", href: "/dining-credit-card-promos-philippines" },
      ...MAJOR_BANK_LINKS,
    ],
  },
  {
    id: "cashback",
    tier: "tier1",
    slug: "credit-card-cashback-promos-ph",
    path: "/credit-card-cashback-promos-ph",
    kicker: "Spend-anywhere & rebate hub",
    shortTitle: "Credit Card Cashback Promos PH",
    seoTitleTemplate: (my) => `Credit Card Cashback Promos PH (${my}) — Spend Anywhere & Rebate Deals`,
    h1Template: (my) => `Credit Card Cashback Promos PH (${my})`,
    description:
      "Browse active spend-anywhere cashback and rebate credit card promos in the Philippines. Compare spend tiers, registration rules, and maximum cashback caps.",
    intro:
      "Track active Philippine credit card cashback and rebate campaigns, including spend-anywhere tiered promos, overseas spend rebates, and partner cashback offers. Always verify SMS/portal registration requirements before spending.",
    showBankFilter: true,
    showCategoryFilter: false,
    faqs: [
      {
        question: "Do spend-anywhere cashback promos require registration?",
        answer:
          "Yes, almost all bank-wide spend-anywhere cashback promos in the Philippines require registering via SMS, Viber, or a bank web portal using your unique promo code before or during the promo period.",
      },
      {
        question: "Do installment purchases count toward cashback spend targets?",
        answer:
          "It depends on the bank. Some campaigns count the full principal amount of 0% merchant installments posted during the promo period, while others count only straight retail transactions or have a separate installment spend track.",
      },
      {
        question: "What transactions are normally excluded from cashback promos?",
        answer:
          "Cash advances, balance transfers, credit-to-cash facilities, quasi-cash (crypto, gaming, e-wallet top-ups), and annual fees or interest charges are commonly excluded. Check the bank's official exclusions list.",
      },
    ],
    crossLinks: [
      ...TIER1_CROSS_LINKS.filter((l) => l.href !== "/credit-card-cashback-promos-ph"),
      ...MAJOR_BANK_LINKS,
    ],
  },
  {
    id: "airport-lounge",
    tier: "tier1",
    slug: "free-airport-lounge-access-credit-cards-ph",
    path: "/free-airport-lounge-access-credit-cards-ph",
    kicker: "Travel perks & NAIA lounge hub",
    shortTitle: "Free Airport Lounge Access Credit Cards PH",
    seoTitleTemplate: (my) => `Free Airport Lounge Access Credit Cards Philippines ${yearFromMonthYear(my)}`,
    h1Template: (my) => `Free Airport Lounge Access Credit Cards PH (${my})`,
    description:
      "Compare Philippine credit cards with complimentary NAIA (PAGSS, Marhaba) and international airport lounge access (Priority Pass, DragonPass, Mastercard Travel Pass) plus current travel promos.",
    intro:
      "Compare Philippine credit cards offering complimentary airport lounge access at NAIA Terminals 1 & 3 (PAGSS, Marhaba) and international airports via Priority Pass, DragonPass, or Mastercard Travel Pass—plus active travel promos.",
    showBankFilter: true,
    showCategoryFilter: false,
    showLoungeDataset: true,
    faqs: [
      {
        question: "Which NAIA lounges accept Philippine credit cards for free entry?",
        answer:
          "PAGSS Lounge (NAIA Terminals 1 and 3) and Marhaba Lounge (NAIA Terminals 1 and 3) are the primary local lounges partnered with premium Philippine credit cards from RCBC, BPI, Metrobank, BDO, Security Bank, UnionBank, and EastWest.",
      },
      {
        question: "Do I need a Priority Pass or Mastercard Travel Pass app before going to the airport?",
        answer:
          "For international lounges (and some local partner lounges), yes. Register your eligible credit card in the Mastercard Travel Pass, DragonPass, or Priority Pass app before your trip so your digital QR pass and remaining visit quota are ready.",
      },
      {
        question: "Can I bring a companion into the airport lounge for free?",
        answer:
          "Companion access depends on your exact card tier. A few elite Philippine cards allow one complimentary companion at local PAGSS lounges, while most cards charge a per-guest fee (or deduct a visit from your annual pass quota).",
      },
      {
        question: "Does lounge access work for domestic flights at NAIA?",
        answer:
          "Most PAGSS and Marhaba lounge partnerships in NAIA Terminals 1 and 3 are located airside in the international departures area and require a same-day international boarding pass. Check your card's specific terminal coverage before flying.",
      },
    ],
    crossLinks: [
      { label: "Cebu Pacific & PAL Credit Card Promos", href: "/cebu-pacific-pal-credit-card-promos" },
      { label: "Travel Credit Card Promos Philippines", href: "/travel-credit-card-promos-philippines" },
      ...BANK_TRAVEL_LINKS.slice(0, 4),
      ...TIER1_CROSS_LINKS.filter((l) => l.href !== "/free-airport-lounge-access-credit-cards-ph"),
      ...MAJOR_BANK_LINKS,
    ],
  },
  {
    id: "grocery-supermarket",
    tier: "tier1",
    slug: "grocery-supermarket-credit-card-promos-ph",
    path: "/grocery-supermarket-credit-card-promos-ph",
    kicker: "Everyday essentials hub",
    shortTitle: "Grocery & Supermarket Credit Card Promos PH",
    seoTitleTemplate: (my) => `Grocery & Supermarket Credit Card Promos PH (${my}) — Cashback & Discounts`,
    h1Template: (my) => `Grocery & Supermarket Credit Card Promos PH (${my})`,
    description:
      "Find active Philippine credit card grocery and supermarket promos at S&R, Landers, WalterMart, SM Supermarket, and Robinsons—cashback, discounts, and free memberships.",
    intro:
      "Save on weekly groceries and warehouse club runs across Philippine banks. Compare active supermarket cashback, Landers membership promos, and online grocery discounts before you check out.",
    showBankFilter: true,
    showCategoryFilter: false,
    faqs: [
      {
        question: "Which Philippine credit cards have active grocery and supermarket promos?",
        answer:
          "Metrobank, BDO, BPI, EastWest, and RCBC regularly run supermarket cashback, online grocery voucher codes (like WalterMart.com), and Landers or S&R membership perks. Check the active listings above by bank.",
      },
      {
        question: "Do supermarket cashback promos require registration?",
        answer:
          "Many bank-wide grocery cashback promos (such as Metrobank's Fill Up and Save Up or BDO Pay Scan-to-Pay rebates) require registering or paying through a specific app channel before transactions count.",
      },
      {
        question: "Do online grocery orders qualify for supermarket credit card promos?",
        answer:
          "Some promos apply exclusively to online platforms like WalterMart.com or GrabMart, while in-store supermarket cashback promos may require physical POS or QR payment at participating branches.",
      },
    ],
    crossLinks: [
      { label: "Gas & Fuel Credit Card Promos PH", href: "/gas-station-credit-card-promos-ph" },
      { label: "Grab & foodpanda Credit Card Promos", href: "/grab-foodpanda-credit-card-promos" },
      ...TIER1_CROSS_LINKS.filter((l) => l.href !== "/grocery-supermarket-credit-card-promos-ph"),
      ...MAJOR_BANK_LINKS,
    ],
  },
  {
    id: "gas-fuel",
    tier: "tier1",
    slug: "gas-station-credit-card-promos-ph",
    path: "/gas-station-credit-card-promos-ph",
    kicker: "Gas & fuel savings hub",
    shortTitle: "Gas & Fuel Credit Card Promos PH",
    seoTitleTemplate: (my) => `Gas & Fuel Credit Card Promos PH (${my}) — Shell, Petron, Unioil & More`,
    h1Template: (my) => `Gas & Fuel Credit Card Promos PH (${my})`,
    description:
      "Compare active Philippine credit card gas and fuel promos at Shell, Petron, Unioil, and Aramco—per-liter fuel discounts, cashback, and bonus points across PH banks.",
    intro:
      "Track active Philippine credit card fuel discounts and gas station rebates across Shell, Petron, Unioil, and Aramco. Check per-liter savings, eligible cards, and participating stations before you gas up.",
    showBankFilter: true,
    showCategoryFilter: false,
    faqs: [
      {
        question: "Which Philippine credit cards give the biggest fuel discounts per liter?",
        answer:
          "Co-branded fuel cards (such as the UnionBank Shell Power Card and Petron BPI Card) and bank partnerships with Unioil or Aramco offer recurring per-liter discounts or rebates. Compare the active promos listed above.",
      },
      {
        question: "Do gas station credit card promos work at all branches nationwide?",
        answer:
          "Usually only at participating stations with eligible payment terminals. Some per-liter discounts also exclude diesel or cap the maximum liters per transaction or per month.",
      },
      {
        question: "Can I stack credit card fuel discounts with station loyalty apps?",
        answer:
          "Policies vary by fuel brand. Some stations let you earn loyalty points alongside card rebates, while instant pump-price discounts often cannot be combined with other promo codes or fleet cards.",
      },
    ],
    crossLinks: [
      { label: "Grocery & Supermarket Promos PH", href: "/grocery-supermarket-credit-card-promos-ph" },
      ...TIER1_CROSS_LINKS.filter((l) => l.href !== "/gas-station-credit-card-promos-ph"),
      ...MAJOR_BANK_LINKS,
    ],
  },
];

function buildBankHub(bank: Bank): HubDefinition {
  return {
    id: `bank-${bank.id}`,
    tier: "tier2",
    slug: bank.hub_slug,
    path: bank.hub_path,
    kicker: `${bank.name} credit card promo hub`,
    shortTitle: `${bank.name} Credit Card Promos`,
    seoTitleTemplate: (my) => `${bank.name} Credit Card Promos (${my}) — Active Deals & Mechanics`,
    h1Template: (my) => `${bank.name} Credit Card Promos (${my})`,
    description: `Compare active ${bank.name} credit card promos for 50% off dining, cashback, 0% installment, travel, shopping, and welcome gifts. Check eligible cards, dates, and official ${bank.name} terms.`,
    intro: `Browse active ${bank.name} credit card promos across dining, cashback, installments, travel, and shopping. Filter by category, scan key dates and eligibility above the fold, and open official ${bank.name} promo links before spending.`,
    bankId: bank.id,
    showBankFilter: false,
    showCategoryFilter: true,
    subNavLinks: bankSubNavFor(bank),
    faqs: [
      {
        question: `What ${bank.name} credit card promos are currently active?`,
        answer: `This hub tracks listed ${bank.name} dining, cashback, travel, shopping, installment, and welcome gift promos from official ${bank.name} listings. Use the filter bar above to narrow by category or sort by promos ending soon.`,
      },
      {
        question: `Do all ${bank.name} credit cards qualify for every listed promo?`,
        answer: `No. ${bank.name} promos are often restricted to specific card tiers, payment networks (Visa, Mastercard, JCB, Amex), or principal cardholders. Always confirm your exact card on the official ${bank.name} promo page before paying.`,
      },
      {
        question: `Do I need to register before using a ${bank.name} credit card promo?`,
        answer: `Instant dining and retail discounts usually apply upon presenting your card, whereas cashback, spend-anywhere, and welcome gift promos often require SMS or online registration first. Check each promo's official link for registration steps.`,
      },
      {
        question: `Can ${bank.name} dining promos be combined with Senior Citizen or PWD discounts?`,
        answer: `In most Philippine restaurants, credit card discounts cannot be stacked with Senior Citizen/PWD discounts or other vouchers. Diners typically choose whichever single discount yields the higher savings.`,
      },
    ],
    crossLinks: [
      ...(BANK_DINING_SET.has(bank.id)
        ? [{ label: `${bank.short_name} Dining Promos`, href: bankDiningPath(bank) }]
        : []),
      ...(BANK_TRAVEL_SET.has(bank.id)
        ? [{ label: `${bank.short_name} Travel Promos`, href: bankTravelPath(bank) }]
        : []),
      ...(BANK_INSTALLMENT_SET.has(bank.id)
        ? [{ label: `${bank.short_name} 0% Installment`, href: bankInstallmentPath(bank) }]
        : []),
      ...(BANK_NAFFL_SET.has(bank.id)
        ? [{ label: `${bank.short_name} NAFFL Promo`, href: bankNafflPath(bank) }]
        : []),
      ...TIER1_CROSS_LINKS,
      ...TIER3_MERCHANT_LINKS.slice(0, 5),
      ...MAJOR_BANK_LINKS.filter((l) => l.href !== bank.hub_path).slice(0, 4),
    ],
  };
}

function buildMerchantHub(merchant: Merchant): HubDefinition {
  const isDining = merchant.category === "dining" || merchant.category === "buffet";
  const faqsByMerchant: Record<string, { question: string; answer: string }[]> = {
    "bistro-group": [
      {
        question: "Which restaurants are part of The Bistro Group credit card promos?",
        answer:
          "Participating Bistro Group concepts commonly include TGIFridays, Italianni's, Texas Roadhouse, Watami, Modern Shang, Bulgogi Brothers, Denny's, Hard Rock Cafe, and Red Lobster—though exact participating restaurants and branches vary per bank promo.",
      },
      {
        question: "Do Bistro Group 50% off credit card promos apply every day?",
        answer:
          "Many Bistro Group 50% off bank promos are limited to specific days (such as Mondays to Fridays or selected weekend windows) and exclude public holidays. Always check valid dining days and minimum spend on the official bank link.",
      },
      {
        question: "Is there a minimum spend or maximum discount cap at Bistro Group?",
        answer:
          "Yes. Most Bistro Group 50% off credit card offers require a minimum single-receipt food bill (commonly ₱2,500–₱3,000) and cap the maximum discount per card per table.",
      },
    ],
    vikings: [
      {
        question: "Which banks offer Vikings Luxury Buffet credit card discounts?",
        answer:
          "Major Philippine banks periodically run buffet discounts, birthday treats, or group dining offers with Vikings, NIU by Vikings, Four Seasons Buffet & Hotpot, and The Alley by Vikings. Check the active listings above or our 50% Off Dining hub for current partners.",
      },
      {
        question: "Can Vikings credit card promos be combined with the Vikings Birthday Promo?",
        answer:
          "Generally no. Vikings typically prohibits stacking credit card discounts with birthday promos, Senior Citizen/PWD discounts, gift certificates, or other in-house promos.",
      },
      {
        question: "Do I need a reservation to use a credit card promo at Vikings?",
        answer:
          "Advance reservations are strongly recommended, especially for weekend lunch and dinner buffets, and some bank promos explicitly require prior booking.",
      },
    ],
    "hotel-buffets": [
      {
        question: "Which Metro Manila hotel buffets frequently offer 50% off credit card promos?",
        answer:
          "Popular hotel buffet partners across Philippine banks include Spectrum (Fairmont Makati), Brasserie on 3 (Conrad Manila), High Street Cafe, Medley Buffet (Okada), Heat, Cafe Ilang-Ilang, Fresh International Buffet, and Marriott Cafe.",
      },
      {
        question: "Do hotel buffet credit card promos require advance reservations?",
        answer:
          "Yes, almost all Metro Manila hotel buffets require advance reservation directly with the hotel restaurant and require you to mention the credit card promo when booking.",
      },
      {
        question: "Are there minimum and maximum diner limits per credit card?",
        answer:
          "Yes. Most 50% off hotel buffet promos set a minimum (often 2 paying adults) and maximum number of guests per card per table (commonly 6 to 10 diners) and disallow bill splitting.",
      },
    ],
    "power-mac-center": [
      {
        question: "Which Philippine credit cards offer 0% installment at Power Mac Center?",
        answer:
          "BPI, BDO, Metrobank, UnionBank, RCBC, EastWest, and Security Bank regularly offer 0% installment (up to 12, 24, or 36 months) and Buy Now Pay Later promos at Power Mac Center, The Loop, and Beyond the Box—availability varies by product and campaign period.",
      },
      {
        question: "Is the 0% installment price the same as the cash price at Power Mac Center?",
        answer:
          "Not always. Apple resellers in the Philippines often quote separate Cash/Straight prices and SRP/Installment prices. Compare the total amount payable on 0% installment against the cash price plus any card cashback promo.",
      },
      {
        question: "How does Buy Now Pay Later (BNPL) work on Apple purchases?",
        answer:
          "BNPL defers your first monthly amortization by 1 to 3 billing cycles depending on the bank. Your full purchase amount is still deducted from your available credit limit right away.",
      },
    ],
    "shopee-lazada": [
      {
        question: "How do I claim Shopee and Lazada credit card vouchers?",
        answer:
          "Most bank vouchers must be collected inside the Shopee or Lazada app voucher hub (or entered manually as a promo code at checkout) while paying with an eligible saved credit card before the redemption cap runs out.",
      },
      {
        question: "When are the biggest Shopee and Lazada credit card promo drops?",
        answer:
          "Watch out for double-digit sales (e.g., 11.11, 12.12), payday sales (15th and 30th), and recurring bank-day vouchers (specific days of the week tied to BPI, BDO, Metrobank, UnionBank, RCBC, or Security Bank).",
      },
      {
        question: "Why did my Shopee or Lazada card voucher stop working at checkout?",
        answer:
          "Common reasons include reaching the daily/monthly redemption cap, falling below the minimum spend after item vouchers, or having excluded digital goods/items in your cart.",
      },
    ],
    "cebu-pacific-pal": [
      {
        question: "Do Cebu Pacific and PAL credit card promos cover taxes and fuel surcharges?",
        answer:
          "Percentage fare discounts usually apply only to the base fare and exclude government taxes, terminal fees, fuel surcharges, baggage add-ons, and seat selection.",
      },
      {
        question: "What is the difference between booking period and travel period?",
        answer:
          "The booking period is the deadline to purchase your ticket using the eligible credit card. The travel period is the set of flight dates covered by the promo—often excluding peak holidays and blackout dates.",
      },
      {
        question: "Can I use a promo code on top of a Cebu Pacific seat sale?",
        answer:
          "Most bank promo codes apply only to regular or designated fare classes and cannot be stacked with piso-fare or flash seat sales. Check the official bank or airline promo terms.",
      },
    ],
    "grab-foodpanda": [
      {
        question: "Do GrabFood and foodpanda credit card vouchers require a promo code?",
        answer:
          "Usually yes. Enter the bank's promo code at checkout after selecting your eligible credit card as the payment method, and check if there is a minimum basket size excluding delivery fees.",
      },
      {
        question: "How many times can I use a Grab or foodpanda credit card promo?",
        answer:
          "Most bank delivery vouchers limit redemptions per user per week or per month (for example, 1x to 4x per cardholder) and are subject to an overall redemption budget.",
      },
      {
        question: "Are GrabMart or pandamart orders included?",
        answer:
          "Some bank codes apply only to GrabFood or foodpanda restaurant orders, while others cover GrabMart, GrabCar, or pandamart separately. Verify eligible services on the official bank link.",
      },
    ],
  };

  return {
    id: `merchant-${merchant.id}`,
    tier: "tier3",
    slug: merchant.hub_slug,
    path: merchant.hub_path,
    kicker: `${merchant.short_name} promo hub`,
    shortTitle: `${merchant.short_name} Credit Card Promos`,
    seoTitleTemplate: (my) => `${merchant.short_name} Credit Card Promos (${my}) — Active Bank Discounts`,
    h1Template: (my) => `${merchant.short_name} Credit Card Promos (${my})`,
    description: `Check active Philippine credit card promos at ${merchant.name} across BPI, BDO, Metrobank, UnionBank, RCBC, EastWest, and Security Bank. Compare discounts, min spend, and dates.`,
    intro: `Find active Philippine credit card discounts, vouchers, and installment deals for ${merchant.name}. ${merchant.branches_note}`,
    merchantId: merchant.id,
    showBankFilter: true,
    showCategoryFilter: false,
    faqs: faqsByMerchant[merchant.id] ?? [
      {
        question: `Which credit cards currently have promos at ${merchant.name}?`,
        answer: `Check the active cards listed above and filter by your bank. Always verify participating branches and promo dates on the official bank page before transacting.`,
      },
    ],
    crossLinks: [
      ...(isDining
        ? [
            { label: "50% Off Dining Credit Card Promos", href: "/50-off-dining-credit-card-promos" },
            { label: "All Dining Promos PH", href: "/dining-credit-card-promos-philippines" },
          ]
        : [
            { label: "Credit Card Cashback Promos PH", href: "/credit-card-cashback-promos-ph" },
            { label: "No Annual Fee for Life Cards PH", href: "/no-annual-fee-for-life-credit-cards-ph" },
          ]),
      ...MAJOR_BANK_LINKS,
      ...TIER3_MERCHANT_LINKS.filter((l) => l.href !== merchant.hub_path).slice(0, 4),
    ],
    emptyStateNote: `No active ${merchant.short_name} credit card promos are currently listed in our latest bank-feed snapshot. Check the related dining/bank hubs below while we monitor official bank updates.`,
  };
}

function buildBankDiningHub(bank: Bank): HubDefinition {
  const path = bankDiningPath(bank);
  return {
    id: `bank-${bank.id}-dining`,
    tier: "tier2",
    slug: path.slice(1),
    path,
    kicker: `${bank.name} dining promo hub`,
    shortTitle: `${bank.name} Dining Credit Card Promos`,
    seoTitleTemplate: (my) => `${bank.name} Dining Credit Card Promos (${my}) — 50% Off Restaurants & Buffets`,
    h1Template: (my) => `${bank.name} Dining Credit Card Promos (${my})`,
    description: `Browse active ${bank.name} dining credit card promos in the Philippines—50% off hotel buffets, Bistro Group deals, restaurants, and cafes. Check min spend, caps, and valid days.`,
    intro: `Compare every active ${bank.name} restaurant, cafe, and hotel buffet credit card promo in one place. Check eligible ${bank.name} card tiers, 50% off discount caps, minimum spend, and valid dining days before booking your table.`,
    bankId: bank.id,
    bankCategoryTag: "dining",
    showBankFilter: false,
    showCategoryFilter: false,
    subNavLinks: bankSubNavFor(bank),
    faqs: [
      {
        question: `Which restaurants offer 50% off with a ${bank.name} credit card?`,
        answer: `Check the active ${bank.name} dining cards listed above—50% off badges are highlighted at the top of each deal, covering participating hotel buffets, group dining brands, and partner restaurants. Always confirm participating branches and blackout dates on ${bank.name}'s official promo page.`,
      },
      {
        question: `Do all ${bank.name} credit cards qualify for ${bank.name} dining promos?`,
        answer: `Not always. Many 50% off hotel buffet and fine-dining promos require specific ${bank.name} card tiers (such as Platinum, Signature, World, or Visa/Mastercard variants), while everyday restaurant deals often cover more ${bank.name} cards. Confirm your exact card on the official mechanics link.`,
      },
      {
        question: `Can I stack a ${bank.name} dining promo with Senior Citizen or PWD discounts?`,
        answer: `In Philippine restaurants, credit card dining promos generally cannot be combined with Senior Citizen/PWD discounts, birthday promos, or other vouchers. You may choose whichever single discount gives the higher savings.`,
      },
    ],
    crossLinks: [
      { label: `All ${bank.short_name} Credit Card Promos`, href: bank.hub_path },
      ...(BANK_NAFFL_SET.has(bank.id)
        ? [{ label: `${bank.short_name} NAFFL Promo`, href: bankNafflPath(bank) }]
        : []),
      { label: "50% Off Dining Promos (All Banks)", href: "/50-off-dining-credit-card-promos" },
      { label: "Metro Manila Hotel Buffets", href: "/hotel-buffet-credit-card-promos-manila" },
      { label: "Bistro Group Promos", href: "/bistro-group-credit-card-promo" },
      ...BANK_DINING_LINKS.filter((l) => l.href !== path),
    ],
  };
}

function buildBankNafflHub(bank: Bank): HubDefinition {
  const path = bankNafflPath(bank);
  const isBdo = bank.id === "bdo";
  return {
    id: `bank-${bank.id}-naffl`,
    tier: "tier2",
    slug: path.slice(1),
    path,
    kicker: `${bank.name} NAFFL & sign-up hub`,
    shortTitle: `${bank.name} NAFFL Credit Card Promo`,
    seoTitleTemplate: (my) =>
      isBdo
        ? `BDO NAFFL & Welcome Cashback Promo (${my}) — Status, Rules & Alternatives`
        : `${bank.name} NAFFL Credit Card Promo (${my}) — No Annual Fee for Life`,
    h1Template: (my) =>
      isBdo
        ? `BDO NAFFL & Welcome Cashback Promos (${my})`
        : `${bank.name} No Annual Fee for Life (NAFFL) Promo (${my})`,
    description: isBdo
      ? `Check BDO's current No Annual Fee for Life (NAFFL) status, annual fee waiver rules, and active ₱5,000–₱8,000 BDO welcome cashback credit card promos in the Philippines.`
      : `Track active ${bank.name} No Annual Fee for Life (NAFFL) credit card promos in the Philippines. Check eligible cards, qualifying spend targets, new-to-bank rules, and official ${bank.name} terms.`,
    intro: isBdo
      ? `BDO rarely runs permanent No Annual Fee for Life (NAFFL) promos and instead offers annual fee waivers plus generous welcome cashback (₱5,000–₱8,000) for new principal cardholders. Track BDO's latest acquisition offers and eligibility rules below.`
      : `Compare active ${bank.name} No Annual Fee for Life (NAFFL) and new-to-bank credit card sign-up offers. Verify eligible ${bank.name} card tiers, qualifying spend periods, excluded transactions, and tagging confirmation rules before applying.`,
    bankId: bank.id,
    bankCategoryTag: "naffl",
    showBankFilter: false,
    showCategoryFilter: false,
    acquisitionOfferTypes: isBdo ? ["naffl", "cashback_welcome", "welcome_gift"] : ["naffl"],
    subNavLinks: bankSubNavFor(bank),
    faqs: isBdo
      ? [
          {
            question: "Does BDO currently have a No Annual Fee for Life (NAFFL) credit card promo?",
            answer:
              "BDO seldom runs permanent NAFFL campaigns; most BDO acquisition promos focus on welcome cashback (such as ₱5,000 for Gold/Classic or ₱8,000 for Elite cards) or first-year free membership. Check the live offers above and compare permanent NAFFL alternatives on our main NAFFL hub.",
          },
          {
            question: "How can I waive my BDO credit card annual fee?",
            answer:
              "BDO cardholders commonly request annual fee waivers through BDO customer service upon billing, subject to BDO's approval and conditional spend, enrollment, or points-redemption options available for their card tier.",
          },
          {
            question: "Do I need to register to claim a BDO welcome cashback promo?",
            answer:
              "Yes—BDO welcome cashback promos typically require registering with a Promo ID sent via SMS/email or through BDO Deals within the stated enrollment window after card approval.",
          },
        ]
      : [
          {
            question: `Who qualifies for the ${bank.name} No Annual Fee for Life (NAFFL) promo?`,
            answer: `Most ${bank.name} NAFFL promos are limited to new-to-bank principal credit card applicants who do not currently hold a principal ${bank.name} credit card—and have not cancelled one within ${bank.name}'s lookback period (commonly 6 to 12 months). Always verify the exact wording on ${bank.name}'s official page.`,
          },
          {
            question: `What transactions count toward the ${bank.name} NAFFL spend requirement?`,
            answer: `Straight retail and online purchases usually qualify once posted within the promo spend window. Cash advances, balance transfers, credit-to-cash facilities, quasi-cash, and gaming transactions are commonly excluded—confirm ${bank.name}'s exact exclusion list before spending.`,
          },
          {
            question: `How will I know when my ${bank.name} credit card is tagged as NAFFL?`,
            answer: `${bank.name} typically sends an SMS or email confirmation 30 to 60 days after you meet the qualifying spend requirement. Keep copies of the promo terms and contact ${bank.name} support if you do not receive tagging confirmation within the stated period.`,
          },
        ],
    crossLinks: [
      { label: "All NAFFL Credit Cards PH (Compare Banks)", href: "/no-annual-fee-for-life-credit-cards-ph" },
      { label: `All ${bank.short_name} Credit Card Promos`, href: bank.hub_path },
      ...(BANK_DINING_SET.has(bank.id)
        ? [{ label: `${bank.short_name} Dining Promos`, href: bankDiningPath(bank) }]
        : []),
      { label: "Credit Card Welcome Gifts PH", href: "/credit-card-welcome-gifts-ph" },
      ...BANK_NAFFL_LINKS.filter((l) => l.href !== path),
    ],
    emptyStateNote: `No active ${bank.name} NAFFL promo is currently listed in our latest snapshot. Compare active NAFFL cards from other Philippine banks below.`,
  };
}

function buildBankTravelHub(bank: Bank): HubDefinition {
  const path = bankTravelPath(bank);
  return {
    id: `bank-${bank.id}-travel`,
    tier: "tier2",
    slug: path.slice(1),
    path,
    kicker: `${bank.name} travel promo hub`,
    shortTitle: `${bank.name} Travel Credit Card Promos`,
    seoTitleTemplate: (my) => `${bank.name} Travel Credit Card Promos (${my}) — Hotels, Flights & Resorts`,
    h1Template: (my) => `${bank.name} Travel Credit Card Promos (${my})`,
    description: `Browse active ${bank.name} travel credit card promos in the Philippines—hotel stays, resort discounts, flights, travel fairs, and Agoda/Trip.com/Klook offers.`,
    intro: `Compare active ${bank.name} hotel, resort, airline, and overseas travel credit card promos in one place. Check booking deadlines, travel periods, and eligible ${bank.name} cards before booking your trip.`,
    bankId: bank.id,
    bankCategoryTag: "travel",
    showBankFilter: false,
    showCategoryFilter: false,
    subNavLinks: bankSubNavFor(bank),
    faqs: [
      {
        question: `What travel promos can I get with a ${bank.name} credit card?`,
        answer: `${bank.name} runs recurring discounts on local resorts, Metro Manila and provincial hotels, airline seat sales, travel booking apps (like Agoda, Klook, and Trip.com), and overseas spend rebates. Check the active offers listed above.`,
      },
      {
        question: `Do ${bank.name} hotel and flight promos require a promo code or special link?`,
        answer: `Many online travel agency deals (Agoda, Klook, Trip.com) only trigger when you book through ${bank.name}'s dedicated partner link or enter a promo code at checkout. Direct hotel stays typically require booking directly with the resort and mentioning the ${bank.name} promo.`,
      },
      {
        question: `Are booking dates and stay dates the same on ${bank.name} travel promos?`,
        answer: `Not always. Most hotel and airline promos list a separate booking deadline and stay/travel window, often with holiday blackout dates. Check both periods on the official ${bank.name} offer page.`,
      },
    ],
    crossLinks: [
      { label: `All ${bank.short_name} Credit Card Promos`, href: bank.hub_path },
      ...(BANK_DINING_SET.has(bank.id)
        ? [{ label: `${bank.short_name} Dining Promos`, href: bankDiningPath(bank) }]
        : []),
      { label: "Free Airport Lounge Access Cards", href: "/free-airport-lounge-access-credit-cards-ph" },
      { label: "Cebu Pacific & PAL Promos", href: "/cebu-pacific-pal-credit-card-promos" },
      { label: "All Travel Promos PH", href: "/travel-credit-card-promos-philippines" },
      ...BANK_TRAVEL_LINKS.filter((l) => l.href !== path),
    ],
  };
}

function buildBankInstallmentHub(bank: Bank): HubDefinition {
  const path = bankInstallmentPath(bank);
  return {
    id: `bank-${bank.id}-installment`,
    tier: "tier2",
    slug: path.slice(1),
    path,
    kicker: `${bank.name} 0% installment hub`,
    shortTitle: `${bank.name} 0% Installment Promos`,
    seoTitleTemplate: (my) => `${bank.name} 0% Installment Credit Card Promos (${my}) — Gadgets & Appliances`,
    h1Template: (my) => `${bank.name} 0% Installment Promos (${my})`,
    description: `Browse active ${bank.name} 0% installment and Buy Now Pay Later credit card promos in the Philippines for Apple/gadgets, appliances, furniture, and tuition.`,
    intro: `Compare current ${bank.name} 0% installment and Buy Now Pay Later (BNPL) offers across electronics, appliances, home stores, and services. Check available installment terms (up to 12, 24, or 36 months) and minimum spend before swiping.`,
    bankId: bank.id,
    bankCategoryTag: "installment",
    showBankFilter: false,
    showCategoryFilter: false,
    subNavLinks: bankSubNavFor(bank),
    faqs: [
      {
        question: `How many months can I split a 0% installment purchase with ${bank.name}?`,
        answer: `Participating ${bank.name} merchant partners commonly offer 3, 6, 12, and 24 months at 0% interest—and up to 36 months on select gadgets, appliances, or furniture depending on the store and minimum spend.`,
      },
      {
        question: `Does a ${bank.name} 0% installment purchase use up my full credit limit?`,
        answer: `In most cases, yes—the full principal purchase amount is deducted from your available credit limit right away and restored gradually as you pay each monthly amortization (unless ${bank.name} grants a separate bonus installment limit on your card).`,
      },
      {
        question: `How does Buy Now Pay Later (BNPL) work with ${bank.name}?`,
        answer: `Buy Now Pay Later defers your first monthly installment billing by 1 to 3 billing cycles depending on the promo terms. Ask the store cashier to run the transaction specifically as BNPL on the ${bank.name} terminal.`,
      },
    ],
    crossLinks: [
      { label: `All ${bank.short_name} Credit Card Promos`, href: bank.hub_path },
      { label: "Power Mac Center Promos", href: "/power-mac-center-credit-card-promo" },
      { label: "All Installment Promos PH", href: "/installment-credit-card-promos-philippines" },
      ...BANK_INSTALLMENT_LINKS.filter((l) => l.href !== path),
    ],
  };
}

export const TIER2_HUBS: HubDefinition[] = BANKS.map(buildBankHub);
export const BANK_DINING_HUBS: HubDefinition[] = BANKS.filter((b) => BANK_DINING_SET.has(b.id)).map(
  buildBankDiningHub,
);
export const BANK_TRAVEL_HUBS: HubDefinition[] = BANKS.filter((b) => BANK_TRAVEL_SET.has(b.id)).map(
  buildBankTravelHub,
);
export const BANK_INSTALLMENT_HUBS: HubDefinition[] = BANKS.filter((b) =>
  BANK_INSTALLMENT_SET.has(b.id),
).map(buildBankInstallmentHub);
export const BANK_NAFFL_HUBS: HubDefinition[] = BANKS.filter((b) => BANK_NAFFL_SET.has(b.id)).map(
  buildBankNafflHub,
);
export const TIER3_HUBS: HubDefinition[] = MERCHANTS.map(buildMerchantHub);

export const ALL_HUBS: HubDefinition[] = [
  ...TIER1_HUBS,
  ...TIER2_HUBS,
  ...BANK_DINING_HUBS,
  ...BANK_TRAVEL_HUBS,
  ...BANK_INSTALLMENT_HUBS,
  ...BANK_NAFFL_HUBS,
  ...TIER3_HUBS,
];
export const HUBS_BY_SLUG = new Map(ALL_HUBS.map((hub) => [hub.slug, hub]));

export function hubForSlug(slug: string): HubDefinition | undefined {
  return HUBS_BY_SLUG.get(slug);
}

export function promosForHub(hub: HubDefinition, allPromos: Promo[]): {
  active: Promo[];
  expired: Promo[];
} {
  let matching: Promo[];

  if (hub.bankId && hub.bankCategoryTag === "dining") {
    matching = allPromos.filter(
      (p) =>
        p.bank_id === hub.bankId &&
        (p.category_tags.includes("dining") || p.category_tags.includes("50-off-dining")),
    );
  } else if (hub.bankId && hub.bankCategoryTag === "travel") {
    matching = allPromos.filter(
      (p) => p.bank_id === hub.bankId && p.category_tags.includes("travel"),
    );
  } else if (hub.bankId && hub.bankCategoryTag === "installment") {
    matching = allPromos.filter(
      (p) => p.bank_id === hub.bankId && p.category_tags.includes("installment"),
    );
  } else if (hub.bankId && hub.bankCategoryTag === "naffl") {
    matching = allPromos.filter(
      (p) =>
        p.bank_id === hub.bankId &&
        (p.category_tags.includes("naffl") || p.category_tags.includes("welcome-gift")),
    );
  } else if (hub.bankId) {
    matching = allPromos.filter((p) => p.bank_id === hub.bankId);
  } else if (hub.merchantId) {
    matching = allPromos.filter((p) => p.merchant_ids.includes(hub.merchantId!));
  } else {
    switch (hub.id) {
      case "naffl":
        matching = allPromos.filter((p) => p.category_tags.includes("naffl"));
        break;
      case "welcome-gifts":
        matching = allPromos.filter(
          (p) => p.category_tags.includes("welcome-gift") && !p.category_tags.includes("naffl"),
        );
        break;
      case "50-off-dining":
        matching = allPromos.filter((p) => p.category_tags.includes("50-off-dining"));
        break;
      case "cashback":
        matching = allPromos.filter((p) => p.category_tags.includes("cashback"));
        break;
      case "airport-lounge":
        matching = allPromos.filter((p) => isAirportLoungePromo(p));
        break;
      case "grocery-supermarket":
        matching = allPromos.filter((p) => isGroceryPromo(p));
        break;
      case "gas-fuel":
        matching = allPromos.filter((p) => isFuelPromo(p));
        break;
      default:
        matching = [];
    }
  }

  const active = sortPromos(
    matching.filter((p) => p.status !== "expired"),
    "featured",
  );
  const expired = matching
    .filter((p) => p.status === "expired")
    .sort((a, b) => (b.valid_until ?? "").localeCompare(a.valid_until ?? ""));

  return { active, expired };
}
