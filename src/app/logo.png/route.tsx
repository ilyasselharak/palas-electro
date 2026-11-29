import { ImageResponse } from "next/og";

// Raster logo for Organization JSON-LD (Google prefers PNG/JPG to SVG). Same mark as /icon.svg.
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#142b50" }}>
        <svg width="400" height="400" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#ffffff" /><path d="M22 47V17h11.5a10 10 0 0 1 0 20H22" fill="none" stroke="#142b50" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><circle cx="44.5" cy="46.5" r="4.5" fill="#f59e0b" /></svg>
      </div>
    ),
    { width: 512, height: 512 },
  );
}
