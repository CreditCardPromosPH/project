"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { trackPromoShareClick } from "../lib/analytics";
import { promoShareUrl } from "../lib/promo-share";

type CopyShareButtonProps = {
  path: string;
  promoTitle: string;
  bank?: string;
  placement?: string;
  className?: string;
  copiedClassName?: string;
  label?: string;
  copiedLabel?: string;
  iconSize?: number;
};

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand below.
    }
  }

  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return ok;
}

export default function CopyShareButton({
  path,
  promoTitle,
  bank,
  placement,
  className = "",
  copiedClassName = "",
  label = "Share",
  copiedLabel = "Copied!",
  iconSize = 14,
}: CopyShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const origin = typeof window !== "undefined" ? window.location.origin : undefined;
    const url = promoShareUrl(path, origin);
    const ok = await copyTextToClipboard(url);
    if (!ok) return;

    trackPromoShareClick({
      bank,
      promo_title: promoTitle,
      share_path: path,
      source_page: typeof window !== "undefined" ? window.location.pathname : "",
      placement,
    });

    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 2000);
  };

  const combinedClassName = [className, copied ? copiedClassName : ""].filter(Boolean).join(" ");

  return (
    <button
      type="button"
      className={combinedClassName}
      data-copied={copied ? "true" : "false"}
      onClick={handleCopy}
      aria-label={copied ? `Link copied for ${promoTitle}` : `Copy share link for ${promoTitle}`}
      title={copied ? "Link copied to clipboard" : "Copy shareable promo link"}
    >
      {copied ? (
        <>
          <Check size={iconSize} aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Share2 size={iconSize} aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
