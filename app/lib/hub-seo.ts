import { manilaDate } from "./bank-promos";
import type { HubDefinition } from "./schema";

export function manilaLongDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(now);
}

export function isEmptyMerchantHub(hub: HubDefinition, activeCount: number) {
  return Boolean(hub.merchantId) && activeCount === 0;
}

export function hubSeoTitle(hub: HubDefinition, monthYear: string, activeCount: number) {
  if (isEmptyMerchantHub(hub, activeCount)) {
    const year = manilaDate().slice(0, 4);
    return `${hub.shortTitle} (${year}): Latest Status & Alternatives`;
  }
  return hub.seoTitleTemplate(monthYear);
}

export function hubSeoDescription(hub: HubDefinition, activeCount: number, asOf = manilaLongDate()) {
  if (isEmptyMerchantHub(hub, activeCount)) {
    const merchantName = hub.shortTitle.replace(/ Credit Card Promos$/, "");
    return `No active ${merchantName} credit card promos as of ${asOf}. See current 50% off dining alternatives from Philippine banks.`;
  }
  return hub.description;
}

export function emptyMerchantStatusNotice(hub: HubDefinition, asOf = manilaLongDate()) {
  const merchantName = hub.shortTitle.replace(/ Credit Card Promos$/, "");
  return `No active ${merchantName} credit card promos as of ${asOf}.`;
}
