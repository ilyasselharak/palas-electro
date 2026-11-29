import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Palas Electro — Électroménager & high-tech au Maroc",
    short_name: "Palas Electro",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f7fa",
    theme_color: "#142b50",
    lang: "fr-MA",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
