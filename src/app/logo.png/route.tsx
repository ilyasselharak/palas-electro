import { ImageResponse } from "next/og";

// Raster logo for Organization JSON-LD (Google prefers PNG/JPG to SVG). Same mark as /icon.svg.
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#1d4ed8" }}>
        <svg width="400" height="400" viewBox="0 0 64 64"><path d="M23 47V17h11a10 10 0 0 1 0 20H23" fill="none" stroke="#ffffff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    ),
    { width: 512, height: 512 },
  );
}
