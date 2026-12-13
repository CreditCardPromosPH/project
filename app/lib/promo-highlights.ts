export type RegistrationSignalKind = "required" | "promo_code" | "check";

export type RegistrationSignal = {
  kind: RegistrationSignalKind;
  label: string;
  note: string;
};

export function isDebitOnly(cardTypes: string): boolean {
  const lower = cardTypes.toLowerCase();
  return (
    lower.includes("debit") &&
    !/(credit|visa|mastercard|jcb|unionpay|american express|amex)/.test(lower)
  );
}

export function extractDiscountHeadline(title: string, summary: string): string | null {
  const text = `${title} ${summary}`;

  if (/\b(no annual fee for life|naffl|free annual fee for life|free[\s-]for[\s-]life|lifetime of free annual fees)\b/i.test(text)) {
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
    /\b(up to\s+)?((?:₱|php|p)\s?[\d,]+(?:\.\d+)?k?)\s*(?:worth\s+of\s+)?(?:free\s+)?(?:welcome\s+)?(cashback|cash back|rebate|off|discount|voucher|egcs?|egift|e-gift)\b/i,
  );
  if (pesoCashback) {
    const prefix = pesoCashback[1] ? "Up to " : "";
    const rawAmount = pesoCashback[2].replace(/^(?:php|p)\s*/i, "₱").replace(/\s+/g, "");
    const rawLabel = pesoCashback[3].toLowerCase();
    const label = rawLabel.startsWith("cash")
      ? "Cashback"
      : rawLabel.startsWith("egc")
        ? "eGC"
        : rawLabel === "off"
          ? "OFF"
          : rawLabel[0].toUpperCase() + rawLabel.slice(1);
    return `${prefix}${rawAmount} ${label}`;
  }

  const savePeso = text.match(/\bsave\s+(up to\s+)?((?:₱|php|p)\s?[\d,]+(?:\.\d+)?k?)\b/i);
  if (savePeso) {
    const prefix = savePeso[1] ? "Up to " : "";
    const rawAmount = savePeso[2].replace(/^(?:php|p)\s*/i, "₱").replace(/\s+/g, "");
    return `${prefix}${rawAmount} OFF`;
  }

  const zeroInstallment = text.match(
    /(?<!\d)0%\s*(?:interest|installment|sip|real 0%)(?:\s*(?:up to|for)\s*(\d{1,2})\s*(?:months|mos\.?))?/i,
  );
  if (zeroInstallment) {
    return zeroInstallment[1] ? `0% up to ${zeroInstallment[1]} mos` : "0% Installment";
  }

  const flexipayZero = text.match(/\b(?:(up to\s+)?(\d{1,2})\s*(?:months|mos\.?)\s+)?flexipayzero\b/i);
  if (flexipayZero) {
    if (flexipayZero[2]) {
      const prefix = flexipayZero[1] ? "up to " : "";
      return `0% ${prefix}${flexipayZero[2]} mos`;
    }
    return "0% Installment";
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
    /(?:minimum|min\.?)\s+(?:single[\s-]receipt\s+)?(?:flexipayzero\s+)?(?:spend|bill|purchase|order)(?:\s+of)?\s*((?:₱|php|p)\s?[\d,]+(?:\.\d+)?)/i,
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

export function extractRegistrationSignal(title: string, summary: string): RegistrationSignal | null {
  const text = `${title} ${summary}`;

  if (/\b(?:no|without)\s+registration\b/i.test(text)) {
    return null;
  }

  if (/\b(?:register|registration|pre-register|enroll|enrollment|opt[\s-]?in)\b/i.test(text)) {
    return {
      kind: "required",
      label: "Registration required",
      note: "The bank listing mentions registration or enrollment. Confirm how and when to register on the official offer page before spending.",
    };
  }

  const codeMatch = text.match(/\b(?:promo|voucher|discount)\s*code(?:\s+([A-Z0-9]{4,20}))?\b/i);
  if (codeMatch) {
    const code = codeMatch[1] && /[A-Z0-9]{4,}/.test(codeMatch[1]) && codeMatch[1] === codeMatch[1].toUpperCase()
      ? codeMatch[1]
      : null;
    return {
      kind: "promo_code",
      label: code ? `Code: ${code}` : "Promo code required",
      note: code
        ? `Listing mentions promo code ${code}. Verify exact checkout steps, minimum spend, and exclusions on the official offer page.`
        : "The bank listing mentions a promo or voucher code. Check the official offer page for the exact code and checkout steps.",
    };
  }

  if (/\b(?:spend\s+anywhere|shop\s+anywhere|swipe\s+back|spend\s+(?:and|&)\s+get)\b/i.test(text)) {
    return {
      kind: "check",
      label: "Check registration",
      note: "Spend-anywhere and cashback campaigns often require SMS, Viber, or web registration before qualifying spend is counted.",
    };
  }

  return null;
}

export function parseCardTypesList(cardTypes: string | null | undefined): string[] {
  if (!cardTypes) return [];
  const seen = new Set<string>();
  const parsed: string[] = [];
  for (const part of cardTypes.split(/\s*;\s*/)) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    parsed.push(trimmed);
  }
  return parsed;
}

export function formatCompactCardTypes(cardTypes: string | null | undefined): string | null {
  const list = parseCardTypesList(cardTypes);
  if (list.length === 0) return null;
  if (list.length <= 2) return list.join(" · ");
  return `${list.slice(0, 2).join(", ")} +${list.length - 2} more`;
}
