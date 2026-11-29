import { ImageResponse } from "next/og";

// Fallback social sharing image (used when no image is set in Admin → SEO).
// Served as a plain route instead of the `opengraph-image` file convention, because that
// convention overrides every page's own og:image (product and category photos).
const size = { width: 1200, height: 630 };

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#142b50", color: "#f8fafc" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="96" height="96" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#ffffff" /><path d="M22 47V17h11.5a10 10 0 0 1 0 20H22" fill="none" stroke="#142b50" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><circle cx="44.5" cy="46.5" r="4.5" fill="#f59e0b" /></svg>
          <div style={{ fontSize: 72, fontWeight: 800, letterSpacing: -2 }}>Palas Electro</div>
        </div>
        <div style={{ fontSize: 44, marginTop: 40, maxWidth: 900, lineHeight: 1.2 }}>Équipez votre maison au meilleur prix</div>
        <div style={{ fontSize: 28, marginTop: 28, color: "#f59e0b" }}>Électroménager & high-tech au Maroc</div>
      </div>
    ),
    size,
  );
}
