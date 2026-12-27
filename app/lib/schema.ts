import type { RegistrationSignal } from "./promo-highlights.ts";

export type PromoCategoryTag =
  | "50-off-dining"
  | "dining"
  | "cashback"
  | "installment"
  | "travel"
  | "shopping"
  | "fuel"
  | "welcome-gift"
  | "naffl"
  | "online"
  | "health-wellness"
  | "services";

export type PromoLifecycleStatus = "active" | "ending_soon" | "expired";

export type AcquisitionPartnerType =
  | "internal_hub"
  | "affiliate_network"
  | "dsa_referral_link"
  | "lead_form";

export type Bank = {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  hub_slug: string;
  hub_path: string;
  legacy_path: string;
  logo_url: string;
  brand_color: string;
  is_major_tier2: boolean;
  acquisition_cta_title: string;
  acquisition_cta_description: string;
  acquisition_cta_label: string;
  acquisition_cta_url: string;
  acquisition_partner_type: AcquisitionPartnerType;
};

export type MerchantCategory =
  | "dining"
  | "buffet"
  | "tech"
  | "ecommerce"
  | "travel"
  | "delivery";

export type Merchant = {
  id: string;
  slug: string;
  hub_slug: string;
  hub_path: string;
  name: string;
  short_name: string;
  category: MerchantCategory;
  branches_note: string;
  logo_url?: string;
  match_terms: string[];
  exclude_terms?: string[];
  require_dining_context?: boolean;
};

export type FlagshipMechanicsSection = {
  heading: string;
  bullets?: string[];
  paragraphs?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
};

export type FlagshipPromoOverride = {
  slug: string;
  match_external_url: string;
  bank_id: string;
  title?: string;
  discount_headline: string;
  eligible_cards?: string[];
  min_spend?: string | null;
  max_discount?: string | null;
  valid_days?: string;
  extra_category_tags?: PromoCategoryTag[];
  extra_merchant_ids?: string[];
  mechanics_summary: string[];
  full_mechanics_sections: FlagshipMechanicsSection[];
  last_verified_at?: string;
  is_featured?: boolean;
};

export type Promo = {
  id: string;
  has_detail_page: boolean;
  slug: string | null;
  title: string;
  bank_id: string;
  bank_name: string;
  merchant_ids: string[];
  category_tags: PromoCategoryTag[];
  raw_categories: string[];
  eligible_cards: string[];
  discount_headline: string | null;
  min_spend: string | null;
  max_discount: string | null;
  valid_from: string | null;
  valid_until: string | null;
  valid_days: string | null;
  registration_signal: RegistrationSignal | null;
  mechanics_summary: string[];
  full_mechanics_sections?: FlagshipMechanicsSection[];
  external_url: string;
  image_url: string;
  status: PromoLifecycleStatus;
  date_check: string;
  is_date_confirmed: boolean;
  days_remaining: number | null;
  date_added: string | null;
  last_verified_at: string;
  original_date_wording: string;
  is_featured: boolean;
};

export type AcquisitionOfferType = "naffl" | "welcome_gift" | "cashback_welcome";

export type AcquisitionOffer = {
  id: string;
  bank_id: string;
  bank_name: string;
  card_name: string;
  offer_type: AcquisitionOfferType;
  reward_summary: string;
  spend_requirement: string;
  spend_window_days: number | null;
  eligibility_note: string;
  apply_url: string;
  image_url?: string;
  valid_until: string | null;
  status: PromoLifecycleStatus;
  flagship_slug?: string;
  share_path?: string;
};

export type LoungeCardEntry = {
  id: string;
  bank_id: string;
  bank_name: string;
  card_name: string;
  lounges: string;
  access_allowance: string;
  network_program: string;
  guest_policy: string;
  eligibility_note: string;
  official_url: string;
};

export type HubTier = "tier1" | "tier2" | "tier3";

export type HubFaq = {
  question: string;
  answer: string;
};

export type HubCrossLink = {
  label: string;
  href: string;
  description?: string;
};

export type HubDefinition = {
  id: string;
  tier: HubTier;
  slug: string;
  path: string;
  kicker: string;
  shortTitle: string;
  seoTitleTemplate: (monthYear: string) => string;
  h1Template: (monthYear: string) => string;
  description: string;
  intro: string;
  bankId?: string;
  bankCategoryTag?: "dining" | "naffl" | "travel" | "installment";
  merchantId?: string;
  showBankFilter: boolean;
  showCategoryFilter: boolean;
  acquisitionOfferTypes?: AcquisitionOfferType[];
  showLoungeDataset?: boolean;
  subNavLinks?: HubCrossLink[];
  faqs: HubFaq[];
  crossLinks: HubCrossLink[];
  emptyStateNote?: string;
};
