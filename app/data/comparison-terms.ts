export const SEE_BANK_TERMS = "See bank terms";

export type NafflTerms = {
  cards: string; // bank & eligible cards
  minSpend: string; // minimum spend + timeframe
  eligibility: string;
  deadlineOverride?: string; // overrides promo.valid_until when official application window differs
};

export type LoungeTerms = {
  cards: string;
  lounges: string;
  perk: string; // visit limit / perk summary
  replacesLoungeEntryId?: string; // evergreen LOUNGE_CARD_ENTRIES id superseded while this promo is active
  excludeFromTable?: boolean; // hide non-free promos (e.g. points redemptions) from the free lounge table
};

export const NAFFL_TERMS: Record<string, NafflTerms> = {
  dc1086f1dcb6fbed: {
    cards:
      "Petron BPI, BPI Rewards, BPI Gold Rewards, BPI Amore Cashback, Robinsons Cashback (Visa), BPI Signature",
    minSpend:
      "₱50,000 (BPI Signature: ₱600,000), within the spend period for your approval date; promo registration required",
    eligibility:
      "No existing principal BPI credit card, and none cancelled in the 12 months before applying",
    deadlineOverride: "App ended Dec 15, 2026",
  },
  e454613d0e994ee2: {
    cards:
      "Eligible Classic, Gold and Platinum tier cards (e.g. RCBC Flex Visa, Mastercard, JCB, AirAsia)",
    minSpend:
      "₱30,000 (Classic tier), ₱40,000 (Gold tier) or ₱60,000 (Platinum tier), within 60 days of receiving the card",
    eligibility:
      "New-to-RCBC principal applicants via branches, direct/corporate sales or co-brand channels; not eligible if you cancelled an RCBC card in the past 24 months",
  },
  af045b9b9545f30a: {
    cards: "Eligible Classic, Gold, Platinum and World cards applied for online",
    minSpend:
      "₱30,000 to ₱100,000 depending on card tier, within 60 days of receiving the card",
    eligibility:
      "New-to-RCBC applicants through RCBC digital channels (online ads, applications.rcbccredit.com, recognized affiliates); not eligible if you cancelled an RCBC card in the past 24 months",
  },
  "9f915255e9f2bb13": {
    cards: "Metrobank Titanium Mastercard",
    minSpend:
      "₱30,000 accumulated within 90 days of card approval; enroll the card in the Metrobank app within 90 days",
    eligibility:
      "New principal Metrobank cardholders with no existing Metrobank principal card, and none held in the past 6 months",
  },
  f44130f8ffde682b: {
    cards: "BankCom principal credit cards (except Corporate)",
    minSpend:
      "₱60,000 Classic, ₱100,000 Gold, ₱150,000 Platinum or Cash Installment, ₱200,000 World; spend period runs to Feb 28, 2027",
    eligibility:
      "New BankCom principal cardholders approved Jul 1–Dec 31, 2026; none cancelled in the past 12 months",
  },
};

export const LOUNGE_TERMS: Record<string, LoungeTerms> = {
  fc3b20339f298e94: {
    cards:
      "RCBC Visa Infinite, RCBC World Mastercard, RCBC Hexagon Club Priority World Mastercard",
    lounges: "PAGSS International Lounge, NAIA Terminal 3",
    perk: "Unlimited free visits during the promo; Visa Infinite also covers 1 companion. No minimum spend. International boarding pass from NAIA T3 required",
    replacesLoungeEntryId: "lounge-rcbc-pagss-t3",
  },
  dc9ddb14dab1d57d: {
    cards: "RCBC UnionPay Diamond Credit Card",
    lounges: "1,200+ lounges worldwide via DragonPass",
    perk: "1 free single entry after registering on U Rewards and spending at least USD 200 in the quarter; limited slots",
  },
  "42ac3e17493b36f6": {
    cards: "RCBC Credit Cards",
    lounges: "PAGSS International Lounge, NAIA Terminal 1",
    perk: "Not free: 19,800 Rewards Points = 1 lounge access (voucher)",
    excludeFromTable: true,
  },
  "312722dd17ab9e98": {
    cards: SEE_BANK_TERMS,
    lounges: "1,700+ Diners Club airport lounges worldwide",
    perk: "2 complimentary airport lounge visits for select cardholders",
  },
};
