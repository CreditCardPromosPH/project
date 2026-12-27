"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardCheck,
  CreditCard,
  ExternalLink,
  Menu,
  Search,
  Tag,
  X,
} from "lucide-react";
import promoDataJson from "../../data/promos-client.json";
import promoMetaJson from "../../data/meta.json";
import { FLAGSHIP_BY_URL } from "../../data/flagship-promos";
import { trackPromoOutboundClick } from "../../lib/analytics";
import { promoSharePath } from "../../lib/promo-share";
import CopyShareButton from "../CopyShareButton";
import {
  extractDiscountHeadline,
  extractMaxDiscount,
  extractMinSpend,
  extractRegistrationSignal,
  extractValidDays,
  formatCompactCardTypes,
  isDebitOnly,
  parseCardTypesList,
  type RegistrationSignal,
} from "../../lib/promo-highlights";

type RawClientPromo = {
  id: string;
  bank: string;
  promo: string;
  category: string;
  categories: string[];
  summary: string;
  startDate: string | null;
  endDate: string | null;
  dateCheck: string;
  cardTypes?: string;
  offerUrl: string;
  imageUrl: string;
  originalDateWording: string;
  dateAdded: string | null;
};

type Promo = RawClientPromo & {
  cardTypes: string;
  cardList: string[];
  cardSummary: string | null;
  discountHeadline: string | null;
  minSpend: string | null;
  maxDiscount: string | null;
  validDays: string | null;
  registrationSignal: RegistrationSignal | null;
  sharePath: string;
};

const promoData: Promo[] = (promoDataJson as RawClientPromo[])
  .filter((item) => !isDebitOnly(item.cardTypes ?? ""))
  .map((item) => {
    const cardTypes = item.cardTypes ?? "";
    const combinedText = `${item.promo} ${item.summary}`;
    const flagship = item.offerUrl ? FLAGSHIP_BY_URL.get(item.offerUrl.trim()) : undefined;
    return {
      ...item,
      cardTypes,
      cardList: parseCardTypesList(cardTypes),
      cardSummary: formatCompactCardTypes(cardTypes),
      discountHeadline: extractDiscountHeadline(item.promo, item.summary),
      minSpend: extractMinSpend(combinedText),
      maxDiscount: extractMaxDiscount(combinedText),
      validDays: extractValidDays(combinedText),
      registrationSignal: extractRegistrationSignal(item.promo, item.summary),
      sharePath: promoSharePath({
        id: item.id,
        slug: flagship?.slug,
        hasDetailPage: Boolean(flagship),
      }),
    };
  });
const promoMeta = promoMetaJson as { checkedAt: string };
const INITIAL_DISPLAY_LIMIT = 24;

const bankMarks: Record<string, string> = {
  BDO: "BDO",
  BPI: "BPI",
  BankCom: "BC",
  Chinabank: "CB",
  EastWest: "EW",
  Maybank: "MB",
  Metrobank: "M",
  RCBC: "RC",
  "Security Bank": "SB",
  UnionBank: "UB",
};

const bankLogos: Record<string, string> = {
  BDO: "https://raw.githubusercontent.com/paymongo-archive/phlogos/master/logos/bdo/bdo.svg",
  BPI: "https://raw.githubusercontent.com/paymongo-archive/phlogos/master/logos/bpi/bpi.svg",
  BankCom: "https://commons.wikimedia.org/wiki/Special:FilePath/Bank%20Of%20Commerce.png?width=120",
  Chinabank: "https://commons.wikimedia.org/wiki/Special:FilePath/Chinabank%202024.svg?width=180",
  EastWest: "https://www.eastwestbanker.com/sites/default/files/2026-03/ew-logo.png",
  Maybank: "https://commons.wikimedia.org/wiki/Special:FilePath/Logo%20wordmark%20Bank%20Maybank%20Indonesia.png?width=220",
  Metrobank: "https://raw.githubusercontent.com/paymongo-archive/phlogos/master/logos/metrobank/metrobank.svg",
  RCBC: "https://commons.wikimedia.org/wiki/Special:FilePath/RCBC%20logo.svg?width=120",
  "Security Bank": "https://raw.githubusercontent.com/paymongo-archive/phlogos/master/logos/security_bank/security_bank.svg",
  UnionBank: "https://commons.wikimedia.org/wiki/Special:FilePath/UnionBank%20PH%20logo.svg?width=180",
};

const bankColors: Record<string, string> = {
  BDO: "#12337d",
  BPI: "#d9a820",
  BankCom: "#f3c82d",
  Chinabank: "#df2637",
  EastWest: "#9b4c82",
  Maybank: "#f0c929",
  Metrobank: "#2870b9",
  RCBC: "#3c83c8",
  "Security Bank": "#1373a5",
  UnionBank: "#ef7c35",
};

const today = new Date();
today.setHours(0, 0, 0, 0);

function formatDate(value: string | null) {
  if (!value) return "Check offer page";
  const normalized = value.slice(0, 10);
  const parsed = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getStatus(promo: Promo) {
  if (!promo.endDate) return "check" as const;
  const end = new Date(`${promo.endDate.slice(0, 10)}T00:00:00`);
  if (end < today) return "expired" as const;
  const days = Math.ceil((end.getTime() - today.getTime()) / 86400000);
  return days <= 30 ? "ending" as const : "active" as const;
}

function PromoImage({ promo }: { promo: Promo }) {
  const [imageSrc, setImageSrc] = useState(promo.imageUrl);
  const [failed, setFailed] = useState(false);

  if (!promo.imageUrl || failed) {
    return (
      <div className="promo-image-fallback" style={{ backgroundColor: bankColors[promo.bank] ?? "#2457d6" }}>
        <BankMark bank={promo.bank} compact />
      </div>
    );
  }

  return (
    // Scraped bank images come from multiple hosts, so the native element preserves their source URLs.
    <img
      className="promo-image"
      src={imageSrc}
      alt={`${promo.bank} credit card promo: ${promo.promo}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      style={{ backgroundColor: bankColors[promo.bank] ?? "#2457d6" }}
      onError={() => {
        if (imageSrc === promo.imageUrl) {
          const separator = promo.imageUrl.includes("?") ? "&" : "?";
          setImageSrc(`${promo.imageUrl}${separator}retry=1`);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}

function BankMark({ bank, compact = false }: { bank: string; compact?: boolean }) {
  const [failed, setFailed] = useState(false);
  const logoUrl = bankLogos[bank];

  if (logoUrl && !failed) {
    return (
      <span className={`bank-logo-shell${compact ? " compact" : ""}`}>
        <img
          className="bank-logo"
          src={logoUrl}
          alt={`${bank} logo`}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }

  return (
    <span className="bank-mark-fallback" style={{ color: bankColors[bank] ?? "#2457d6" }}>
      {bankMarks[bank] ?? bank.slice(0, 2).toUpperCase()}
    </span>
  );
}

function directoryParamsFromLocation() {
  const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
  const hashParams = new URLSearchParams(hash.includes("=") ? hash : "");
  const searchParams = new URLSearchParams(window.location.search);
  const read = (key: string) => {
    const fromHash = hashParams.getAll(key);
    return fromHash.length ? fromHash : searchParams.getAll(key);
  };
  return {
    banks: read("bank").flatMap((value) => value.split(",")).filter(Boolean),
    categories: read("category").flatMap((value) => value.split(",")).filter(Boolean),
    query: hashParams.get("q") ?? searchParams.get("q"),
    sort: hashParams.get("sort") ?? searchParams.get("sort"),
    promoId: hashParams.get("promo") ?? searchParams.get("promo"),
  };
}

function trackHomepageOutboundClick(promo: Promo, placement: "homepage_card" | "homepage_drawer") {
  trackPromoOutboundClick({
    bank: promo.bank,
    category: promo.category || promo.categories[0] || "",
    promo_title: promo.promo,
    source_page: window.location.pathname,
    destination_url: promo.offerUrl,
    placement,
  });
}

export default function HomeDirectory({
  heading,
  footer,
}: {
  heading: ReactNode;
  footer: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [selectedBanks, setSelectedBanks] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sort, setSort] = useState("newest");
  const [openFilterMenu, setOpenFilterMenu] = useState<"banks" | "categories" | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState<Promo | null>(null);
  const [displayLimit, setDisplayLimit] = useState(INITIAL_DISPLAY_LIMIT);

  const banks = useMemo(() => {
    const counts = new Map<string, number>();
    promoData.forEach((promo) => counts.set(promo.bank, (counts.get(promo.bank) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    promoData.forEach((promo) => promo.categories.forEach((category) => counts.set(category, (counts.get(category) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, []);

  useEffect(() => {
    const applyDirectoryParams = () => {
      const requested = directoryParamsFromLocation();
      const validBanks = new Set(promoData.map((promo) => promo.bank));
      const validCategories = new Set(promoData.flatMap((promo) => promo.categories));
      const nextBanks = requested.banks.filter((bank) => validBanks.has(bank));
      const nextCategories = requested.categories.filter((category) => validCategories.has(category));

      // Hydrate directory filters from hash fragments first, then legacy query bookmarks.
      setSelectedBanks([...new Set(nextBanks)]);
      setSelectedCategories([...new Set(nextCategories)]);
      setQuery(requested.query ?? "");
      if (requested.sort && ["ending", "newest", "bank", "title"].includes(requested.sort)) {
        setSort(requested.sort);
      }
      if (nextBanks.length || nextCategories.length || requested.query) {
        setDisplayLimit(40);
        requestAnimationFrame(() => {
          document.getElementById("directory-filters")?.scrollIntoView({ block: "start" });
        });
      }
      if (requested.promoId) {
        const matched = promoData.find((item) => item.id === requested.promoId);
        if (matched) setSelectedPromo(matched);
      }
    };

    applyDirectoryParams();
    window.addEventListener("hashchange", applyDirectoryParams);
    window.addEventListener("popstate", applyDirectoryParams);
    return () => {
      window.removeEventListener("hashchange", applyDirectoryParams);
      window.removeEventListener("popstate", applyDirectoryParams);
    };
  }, []);

  const filteredPromos = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const result = promoData.filter((promo) => {
      const matchesQuery =
        !normalizedQuery ||
        [
          promo.promo,
          promo.bank,
          promo.summary,
          promo.category,
          promo.cardTypes,
          promo.discountHeadline ?? "",
        ].some((value) => value.toLowerCase().includes(normalizedQuery));
      const matchesBank = selectedBanks.length === 0 || selectedBanks.includes(promo.bank);
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.some((category) => promo.categories.includes(category));
      return matchesQuery && matchesBank && matchesCategory;
    });

    return result.sort((a, b) => {
      if (sort === "newest") return (b.dateAdded ?? "").localeCompare(a.dateAdded ?? "");
      if (sort === "bank") return a.bank.localeCompare(b.bank) || a.promo.localeCompare(b.promo);
      if (sort === "title") return a.promo.localeCompare(b.promo);
      return (a.endDate ?? "9999-12-31").localeCompare(b.endDate ?? "9999-12-31");
    });
  }, [query, selectedBanks, selectedCategories, sort]);

  const toggleValue = (value: string, selected: string[], setter: (next: string[]) => void) => {
    setter(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]);
    setDisplayLimit(INITIAL_DISPLAY_LIMIT);
  };

  const clearFilters = () => {
    setSelectedBanks([]);
    setSelectedCategories([]);
    setQuery("");
  };

  const activeFilterCount = selectedBanks.length + selectedCategories.length;
  const visiblePromos = filteredPromos.slice(0, displayLimit);

  return (
    <main
      className="site-shell"
      onClick={(event) => {
        if (!(event.target instanceof HTMLElement) || !event.target.closest(".filter-dropdown")) {
          setOpenFilterMenu(null);
        }
      }}
    >
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand" href="/" aria-label="Credit Card Promos home">
            <img className="brand-logo" src="/logo.svg" alt="CreditCardPromos.ph" width="720" height="180" />
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            <Link href="/">Home</Link>
            <Link href="/guides">Guides</Link>
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/terms-of-use">Terms</Link>
          </nav>
          <button className="mobile-menu-button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Toggle menu" aria-expanded={mobileMenuOpen}>
            <Menu size={22} />
          </button>
        </div>
        {mobileMenuOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <Link href="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
            <Link href="/guides" onClick={() => setMobileMenuOpen(false)}>Guides</Link>
            <Link href="/privacy-policy" onClick={() => setMobileMenuOpen(false)}>Privacy</Link>
            <Link href="/terms-of-use" onClick={() => setMobileMenuOpen(false)}>Terms</Link>
          </nav>
        )}
      </header>

      <div className="page-content" id="top">
        {heading}
        <p className="results-note">{filteredPromos.length.toLocaleString()} current promotions across {banks.length} banks</p>

        <div className="content-search-row" id="directory-filters">
          <form className="content-search" onSubmit={(event) => event.preventDefault()}>
            <Search size={21} strokeWidth={2.2} aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search promos" aria-label="Search all promotions" />
            <button type="submit">Search</button>
          </form>
          <label className="sort-control">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort promotions">
              <option value="ending">Ending soon</option>
              <option value="newest">Recently added</option>
              <option value="bank">Bank</option>
              <option value="title">Promo name</option>
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
        </div>

        <section className="filter-panel" aria-label="Promotion filters">
          <div className="filter-group bank-filter-group">
            <div className="filter-dropdown">
              <button className={`filter-dropdown-trigger ${openFilterMenu === "banks" ? "is-open" : ""}`} onClick={() => setOpenFilterMenu(openFilterMenu === "banks" ? null : "banks")} aria-expanded={openFilterMenu === "banks"} aria-haspopup="listbox">
                <span className="filter-dropdown-copy"><strong>Banks</strong><span>{selectedBanks.length ? `${selectedBanks.length} selected` : "All banks"}</span></span>
                <ChevronDown size={18} aria-hidden="true" />
              </button>
              {openFilterMenu === "banks" && (
                <div className="filter-dropdown-menu" role="listbox" aria-label="Select banks">
                  {banks.map(([bank, count]) => {
                    const selected = selectedBanks.includes(bank);
                    return (
                      <button type="button" key={bank} className={`filter-menu-option ${selected ? "selected" : ""}`} onClick={() => toggleValue(bank, selectedBanks, setSelectedBanks)} aria-pressed={selected}>
                        <span className="filter-option-check">{selected && <Check size={14} strokeWidth={3} />}</span>
                        <BankMark bank={bank} compact />
                        <span>{bank}</span>
                        <small>{count}</small>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-dropdown">
              <button className={`filter-dropdown-trigger ${openFilterMenu === "categories" ? "is-open" : ""}`} onClick={() => setOpenFilterMenu(openFilterMenu === "categories" ? null : "categories")} aria-expanded={openFilterMenu === "categories"} aria-haspopup="listbox">
                <span className="filter-dropdown-copy"><strong>Categories</strong><span>{selectedCategories.length ? `${selectedCategories.length} selected` : "All categories"}</span></span>
                <ChevronDown size={18} aria-hidden="true" />
              </button>
              {openFilterMenu === "categories" && (
                <div className="filter-dropdown-menu" role="listbox" aria-label="Select categories">
                  {categories.map(([category, count]) => {
                    const selected = selectedCategories.includes(category);
                    return (
                      <button type="button" key={category} className={`filter-menu-option ${selected ? "selected" : ""}`} onClick={() => toggleValue(category, selectedCategories, setSelectedCategories)} aria-pressed={selected}>
                        <span className="filter-option-check">{selected && <Check size={14} strokeWidth={3} />}</span>
                        <Tag size={16} />
                        <span>{category}</span>
                        <small>{count}</small>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {activeFilterCount > 0 && <button className="clear-filters" onClick={clearFilters}><X size={15} /> Clear all filters</button>}
        </section>

        <div className="listing-toolbar">
          <p>Showing <strong>{visiblePromos.length.toLocaleString()}</strong> of <strong>{filteredPromos.length.toLocaleString()}</strong> promotions</p>
          <p className="last-checked">Last checked {formatDate(promoMeta.checkedAt)}</p>
        </div>

        {visiblePromos.length > 0 ? (
          <section aria-labelledby="current-promos-heading">
            <h2 id="current-promos-heading" className="sr-only">Current credit card promos</h2>
            <div className="promo-grid">
            {visiblePromos.map((promo) => {
              const status = getStatus(promo);
              return (
                <article className={`promo-card ${status === "expired" ? "is-expired" : ""}`} key={promo.id}>
                  <button className="promo-card-button" onClick={() => setSelectedPromo(promo)} aria-label={`View ${promo.promo}`}>
                    <div className="promo-media">
                      <PromoImage promo={promo} />
                      <span className="promo-bank-badge"><BankMark bank={promo.bank} /><span>{promo.bank}</span></span>
                      {status === "ending" && <span className="ending-badge">Ending soon</span>}
                    </div>
                    <div className="promo-card-body">
                      <div className="tag-row">
                        {promo.discountHeadline && (
                          <span className="promo-discount-badge">{promo.discountHeadline}</span>
                        )}
                        {promo.registrationSignal && (
                          <span
                            className={`promo-reg-badge ${promo.registrationSignal.kind === "promo_code" ? "is-code" : ""}`}
                            title={promo.registrationSignal.note}
                          >
                            <ClipboardCheck size={13} aria-hidden="true" />
                            {promo.registrationSignal.label}
                          </span>
                        )}
                        {promo.categories.slice(0, 2).map((category) => (
                          <span className="promo-tag" key={category}>
                            {category}
                          </span>
                        ))}
                      </div>
                      <h3>{promo.promo || "Untitled promotion"}</h3>
                      <p>{promo.summary || "Open the offer page for the latest details."}</p>
                      <div className="promo-meta-stack">
                        {(promo.minSpend || promo.maxDiscount) && (
                          <div className="promo-meta">
                            <span>
                              <Tag size={15} aria-hidden="true" />
                              {[
                                promo.minSpend ? `Min. spend ${promo.minSpend}` : null,
                                promo.maxDiscount ? `Max cap ${promo.maxDiscount}` : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </div>
                        )}
                        {promo.cardSummary && (
                          <div className="promo-meta">
                            <span>
                              <CreditCard size={15} aria-hidden="true" />
                              {promo.cardSummary}
                            </span>
                          </div>
                        )}
                        <div className="promo-meta">
                          <span>
                            <CalendarDays size={15} aria-hidden="true" />
                            {promo.endDate ? `Valid until ${formatDate(promo.endDate)}` : "Check offer dates"}
                            {promo.validDays ? ` (${promo.validDays})` : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                  <div className="promo-card-footer">
                    <a
                      className="offer-link"
                      href={promo.offerUrl || "#"}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(event) => {
                        event.stopPropagation();
                        trackHomepageOutboundClick(promo, "homepage_card");
                      }}
                    >
                      View offer <ExternalLink size={14} />
                    </a>
                    <CopyShareButton
                      path={promo.sharePath}
                      promoTitle={`${promo.bank} ${promo.promo}`}
                      bank={promo.bank}
                      placement="homepage_card"
                      className="promo-share-button"
                      copiedClassName="is-copied"
                      iconSize={14}
                    />
                  </div>
                </article>
              );
            })}
            </div>
          </section>
        ) : (
          <section className="empty-state"><Search size={26} /><h2>No promotions found</h2><p>Try a different search or clear your filters.</p><button onClick={clearFilters}>Clear filters</button></section>
        )}

        {displayLimit < filteredPromos.length && <button className="load-more" onClick={() => setDisplayLimit((limit) => limit + 40)}>Load more promotions</button>}
      </div>

      {selectedPromo && (
        <div className="drawer-backdrop" role="presentation" onClick={() => setSelectedPromo(null)}>
          <aside className="promo-drawer" role="dialog" aria-modal="true" aria-labelledby="promo-drawer-title" onClick={(event) => event.stopPropagation()}>
            <button className="drawer-close" onClick={() => setSelectedPromo(null)} aria-label="Close promotion details"><X size={22} /></button>
            <div className="drawer-media"><PromoImage promo={selectedPromo} /></div>
            <div className="drawer-content">
              <div className="tag-row">
                {selectedPromo.discountHeadline && (
                  <span className="promo-discount-badge">{selectedPromo.discountHeadline}</span>
                )}
                {selectedPromo.registrationSignal && (
                  <span
                    className={`promo-reg-badge ${selectedPromo.registrationSignal.kind === "promo_code" ? "is-code" : ""}`}
                  >
                    <ClipboardCheck size={13} aria-hidden="true" />
                    {selectedPromo.registrationSignal.label}
                  </span>
                )}
                {selectedPromo.categories.map((category) => (
                  <span className="promo-tag" key={category}>
                    {category}
                  </span>
                ))}
              </div>
              <div className="drawer-bank"><BankMark bank={selectedPromo.bank} /> {selectedPromo.bank}</div>
              <h2 id="promo-drawer-title">{selectedPromo.promo}</h2>
              <p className="drawer-summary">{selectedPromo.summary || "Open the offer page for the full promotion details."}</p>
              {selectedPromo.registrationSignal && (
                <div className={`drawer-reg-callout ${selectedPromo.registrationSignal.kind === "promo_code" ? "is-code" : ""}`}>
                  <ClipboardCheck size={18} aria-hidden="true" />
                  <div>
                    <strong>{selectedPromo.registrationSignal.label}</strong>
                    <p>{selectedPromo.registrationSignal.note}</p>
                  </div>
                </div>
              )}
              <dl className="detail-list">
                <div>
                  <dt><CreditCard size={17} /> Eligible cards</dt>
                  <dd>
                    {selectedPromo.cardList.length > 0
                      ? selectedPromo.cardList.join(", ")
                      : `Check official ${selectedPromo.bank} offer page`}
                  </dd>
                </div>
                {selectedPromo.minSpend && (
                  <div>
                    <dt><Tag size={17} /> Min. spend</dt>
                    <dd>{selectedPromo.minSpend}</dd>
                  </div>
                )}
                {selectedPromo.maxDiscount && (
                  <div>
                    <dt><Tag size={17} /> Max discount</dt>
                    <dd>{selectedPromo.maxDiscount}</dd>
                  </div>
                )}
                <div>
                  <dt><CalendarDays size={17} /> Dates</dt>
                  <dd>
                    {selectedPromo.startDate
                      ? `${formatDate(selectedPromo.startDate)} to ${formatDate(selectedPromo.endDate)}`
                      : formatDate(selectedPromo.endDate)}
                    {selectedPromo.validDays ? ` (${selectedPromo.validDays})` : ""}
                  </dd>
                </div>
                {selectedPromo.originalDateWording && <div><dt>Source wording</dt><dd>{selectedPromo.originalDateWording}</dd></div>}
              </dl>
              <div className="drawer-actions">
                <a
                  className="drawer-offer-link"
                  href={selectedPromo.offerUrl || "#"}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackHomepageOutboundClick(selectedPromo, "homepage_drawer")}
                >
                  Open original offer <ExternalLink size={17} />
                </a>
                <CopyShareButton
                  path={selectedPromo.sharePath}
                  promoTitle={`${selectedPromo.bank} ${selectedPromo.promo}`}
                  bank={selectedPromo.bank}
                  placement="homepage_drawer"
                  className="drawer-share-button"
                  copiedClassName="is-copied"
                  label="Copy link"
                  copiedLabel="Link copied!"
                  iconSize={16}
                />
              </div>
              <p className="drawer-note">Listing summary from the bank page. Confirm the full terms, eligible cards, and current availability with the bank.</p>
            </div>
          </aside>
        </div>
      )}
      {footer}
    </main>
  );
}
