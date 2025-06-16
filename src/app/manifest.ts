import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Plan Pakki",
    short_name: "Plan Pakki",
    description: "Pick a plan with friends, without the endless group chat.",
    start_url: "/",
    display: "standalone",
    background_color: "#fceef4",
    theme_color: "#c8105f",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
