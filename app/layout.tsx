import type { Metadata } from "next";
import Script from "next/script";
import { DEFAULT_OG_IMAGE } from "./lib/site-metadata";
import "./globals.css";

const GA_MEASUREMENT_ID = "G-GT1D9QCXGY";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.creditcardpromos.ph"),
  title: "CreditCardPromos.ph",
  description: "Independent directory of current Philippine credit card promotions.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    siteName: "CreditCardPromos.ph",
    locale: "en_PH",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-PH">
      <body>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
