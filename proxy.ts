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

const FILTER_PARAMS = ["bank", "category", "q", "sort"] as const;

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

  const hasOtherFilters =
    searchParams.has("category") ||
    searchParams.has("q") ||
    searchParams.has("sort");

  // Permanently redirect single-bank filter URLs (e.g. /?bank=UnionBank) to their clean hub.
  if (bankValues.length === 1 && !hasOtherFilters) {
    const hubPath = BANK_HUB_BY_PARAM[bankValues[0].toLowerCase()];
    if (hubPath) {
      const targetUrl = new URL(hubPath, request.url);
      return NextResponse.redirect(targetUrl, 301);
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
