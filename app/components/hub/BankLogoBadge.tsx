"use client";

import { useState } from "react";
import styles from "./hub.module.css";

export default function BankLogoBadge({
  name,
  logoUrl,
  brandColor,
}: {
  name: string;
  logoUrl?: string;
  brandColor?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (logoUrl && !failed) {
    return (
      <span className={styles.bankLogoPill}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.bankLogoImg}
          src={logoUrl}
          alt={`${name} logo`}
          width={28}
          height={28}
          loading="eager"
          onError={() => setFailed(true)}
        />
        <span>{name}</span>
      </span>
    );
  }

  return (
    <span className={styles.bankLogoPill}>
      <span
        className={styles.bankDot}
        style={{ backgroundColor: brandColor ?? "#2457d6" }}
        aria-hidden="true"
      />
      <span>{name}</span>
    </span>
  );
}
