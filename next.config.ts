import type { NextConfig } from "next";

const config: NextConfig = {
  // Otherwise both would write an AGENTS.md into the project during development
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
};

export default config;
