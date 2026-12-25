import type { NextConfig } from "next";

const config: NextConfig = {
  // Otherwise both would write an AGENTS.md into the project during development
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  // Some browsers always ask for this name as well
  rewrites: async () => [{ source: "/favicon.ico", destination: "/icon.svg" }],
};

export default config;
