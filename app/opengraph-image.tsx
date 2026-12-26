import { ImageResponse } from "next/og";

export const alt = "Credit Card Promos Philippines";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "linear-gradient(135deg, #173e9e 0%, #2457d6 55%, #1d2a43 100%)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 1, opacity: 0.9 }}>
          CreditCardPromos.ph
        </div>
        <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.1, marginTop: 18, maxWidth: 980 }}>
          Credit Card Promos Philippines
        </div>
        <div style={{ fontSize: 32, marginTop: 24, opacity: 0.92, maxWidth: 900 }}>
          Latest bank offers for dining, cashback, travel, and installments
        </div>
      </div>
    ),
    size,
  );
}
