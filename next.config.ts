import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  env: {
    // The cloud name is public. Fall back to the server variable so image URLs never miss it.
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME || "",
  },
  poweredByHeader: false,
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  images: {
    // Product images use a custom Cloudinary loader (see src/components/shared/store-image.tsx).
    formats: ["image/avif", "image/webp"],
    qualities: [75, 80],
    // Cloudinary (custom loader) and Palas's own Convex file storage (products cloned from Electro Darna).
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "*.convex.cloud", pathname: "/api/storage/**" },
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: "1mb" },
  },
  async redirects() {
    // One sitemap only: /sitemap.xml (the one robots.txt points to). The old per-section files
    // repeated its URLs; send anything that still asks for them to the real one.
    return [{ source: "/sitemaps/:path*", destination: "/sitemap.xml", permanent: true }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
