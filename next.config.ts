import type { NextConfig } from "next";

const config: NextConfig = {
  // Otherwise both would write an AGENTS.md into the project during development
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  // The container only needs the files that the app really uses
  output: process.env.STANDALONE ? "standalone" : undefined,
  // The preview picture reads its font from this package while the app is running
  outputFileTracingIncludes: {
    "/p/[slug]/opengraph-image": ["node_modules/@fontsource/baloo-bhaijaan-2/files/*latin-700*"],
  },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "same-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
  // Some browsers always ask for this name as well
  rewrites: async () => [{ source: "/favicon.ico", destination: "/icon.svg" }],
};

export default config;
