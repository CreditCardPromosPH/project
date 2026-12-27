import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BANK_HUB_BY_PARAM: Record<string, string> = {
  bpi: "/bpi-credit-card-promos",
  bdo: "/bdo-credit-card-promos",
  metrobank: "/metrobank-credit-card-promos",
  unionbank: "/unionbank-credit-card-promos",
  rcbc: "/rcbc-credit-card-promos",
  eastwest: "/eastwest-credit-card-promos",
  "security bank": "/security-bank-credit-card-promos",
  "security-bank": "/security-bank-credit-card-promos",
  bankcom: "/bankcom-credit-card-promos",
  chinabank: "/chinabank-credit-card-promos",
  maybank: "/maybank-credit-card-promos",
};

const BANK_DINING_HUB_BY_PARAM: Record<string, string> = {
  bpi: "/bpi-dining-credit-card-promos",
  bdo: "/bdo-dining-credit-card-promos",
  metrobank: "/metrobank-dining-credit-card-promos",
  unionbank: "/unionbank-dining-credit-card-promos",
  rcbc: "/rcbc-dining-credit-card-promos",
  eastwest: "/eastwest-dining-credit-card-promos",
};

const BANK_TRAVEL_HUB_BY_PARAM: Record<string, string> = {
  bpi: "/bpi-travel-credit-card-promos",
  bdo: "/bdo-travel-credit-card-promos",
  metrobank: "/metrobank-travel-credit-card-promos",
  unionbank: "/unionbank-travel-credit-card-promos",
  rcbc: "/rcbc-travel-credit-card-promos",
  eastwest: "/eastwest-travel-credit-card-promos",
  "security bank": "/security-bank-travel-credit-card-promos",
  "security-bank": "/security-bank-travel-credit-card-promos",
};

const BANK_INSTALLMENT_HUB_BY_PARAM: Record<string, string> = {
  bpi: "/bpi-installment-credit-card-promos",
  bdo: "/bdo-installment-credit-card-promos",
  metrobank: "/metrobank-installment-credit-card-promos",
  rcbc: "/rcbc-installment-credit-card-promos",
  eastwest: "/eastwest-installment-credit-card-promos",
  "security bank": "/security-bank-installment-credit-card-promos",
  "security-bank": "/security-bank-installment-credit-card-promos",
};

const FILTER_PARAMS = ["bank", "category", "q", "sort", "promo"] as const;

export function proxy(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const hasFilterParam = FILTER_PARAMS.some((param) => searchParams.has(param));

  if (!hasFilterParam) {
    return NextResponse.next();
  }

  const bankValues = searchParams
    .getAll("bank")
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);

  const categoryValues = searchParams
    .getAll("category")
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);

  const hasSearchOrSort = searchParams.has("q") || searchParams.has("sort");

  // Permanently redirect single-bank filter URLs (e.g. /?bank=UnionBank) to their clean hub.
  if (bankValues.length === 1 && categoryValues.length === 0 && !hasSearchOrSort) {
    const hubPath = BANK_HUB_BY_PARAM[bankValues[0].toLowerCase()];
    if (hubPath) {
      return NextResponse.redirect(new URL(hubPath, request.url), 301);
    }
  }

  // Permanently redirect single-bank Dining, Travel, or Installment filter URLs to their dedicated hub.
  if (bankValues.length === 1 && categoryValues.length === 1 && !hasSearchOrSort) {
    const bankKey = bankValues[0].toLowerCase();
    const categoryKey = categoryValues[0].toLowerCase();

    if (categoryKey === "dining" && BANK_DINING_HUB_BY_PARAM[bankKey]) {
      return NextResponse.redirect(new URL(BANK_DINING_HUB_BY_PARAM[bankKey], request.url), 301);
    }
    if (
      (categoryKey === "travel & leisure" || categoryKey === "travel") &&
      BANK_TRAVEL_HUB_BY_PARAM[bankKey]
    ) {
      return NextResponse.redirect(new URL(BANK_TRAVEL_HUB_BY_PARAM[bankKey], request.url), 301);
    }
    if (
      (categoryKey === "installments & financing" || categoryKey === "installments") &&
      BANK_INSTALLMENT_HUB_BY_PARAM[bankKey]
    ) {
      return NextResponse.redirect(new URL(BANK_INSTALLMENT_HUB_BY_PARAM[bankKey], request.url), 301);
    }
  }

  // Keep multi-filter and category query URLs working for users, but prevent Google from indexing them.
  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, follow");
  response.headers.set("Link", '<https://www.creditcardpromos.ph/>; rel="canonical"');
  return response;
}

export const config = {
  matcher: ["/"],
};
