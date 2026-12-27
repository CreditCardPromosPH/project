import Link from "next/link";
import { BANKS } from "../../data/banks";
import { MERCHANTS } from "../../data/merchants";

const INTENT_HUBS = [
  { href: "/50-off-dining-credit-card-promos", label: "50% Off Dining" },
  { href: "/no-annual-fee-for-life-credit-cards-ph", label: "NAFFL Cards" },
  { href: "/free-airport-lounge-access-credit-cards-ph", label: "Airport Lounge" },
  { href: "/travel-credit-card-promos-philippines", label: "Travel" },
  { href: "/credit-card-cashback-promos-ph", label: "Cashback" },
  { href: "/credit-card-welcome-gifts-ph", label: "Welcome Gifts" },
  { href: "/installment-credit-card-promos-philippines", label: "0% Installment" },
  { href: "/hotel-buffet-credit-card-promos-manila", label: "Hotel Buffets" },
  { href: "/dining-credit-card-promos-philippines", label: "Dining" },
  { href: "/grocery-supermarket-credit-card-promos-ph", label: "Grocery & Supermarket" },
  { href: "/gas-station-credit-card-promos-ph", label: "Gas & Fuel" },
];

export function HomeHubQuickLinks() {
  return (
    <nav className="hub-quick-links" aria-label="Popular credit card promo hubs">
      <h2 className="hub-quick-links-heading">Browse promo hubs</h2>
      <div className="hub-quick-links-row">
        {INTENT_HUBS.slice(0, 8).map((hub) => (
          <Link key={hub.href} href={hub.href}>
            {hub.label}
          </Link>
        ))}
        {BANKS.filter((bank) => bank.is_major_tier2).map((bank) => (
          <Link key={bank.hub_path} href={bank.hub_path}>
            {bank.short_name}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function HomeHubFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <section aria-labelledby="footer-banks-heading">
          <h2 id="footer-banks-heading">Credit card promos by bank</h2>
          <ul>
            {BANKS.map((bank) => (
              <li key={bank.hub_path}>
                <Link href={bank.hub_path}>{bank.name} Credit Card Promos</Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="footer-intent-heading">
          <h2 id="footer-intent-heading">Promo types</h2>
          <ul>
            {INTENT_HUBS.map((hub) => (
              <li key={hub.href}>
                <Link href={hub.href}>{hub.label}</Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="footer-merchants-heading">
          <h2 id="footer-merchants-heading">Merchant promo hubs</h2>
          <ul>
            {MERCHANTS.map((merchant) => (
              <li key={merchant.hub_path}>
                <Link href={merchant.hub_path}>{merchant.short_name} Credit Card Promos</Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="footer-site-heading">
          <h2 id="footer-site-heading">Site</h2>
          <ul>
            <li><Link href="/">Credit Card Promos home</Link></li>
            <li><Link href="/guides">Guides</Link></li>
            <li><Link href="/privacy-policy">Privacy Policy</Link></li>
            <li><Link href="/terms-of-use">Terms of Use</Link></li>
          </ul>
        </section>
      </div>
    </footer>
  );
}
