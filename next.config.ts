import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build ID único por deploy (ajuda a evitar cache antigo na Vercel)
  generateBuildId: async () => {
    return `build-${Date.now()}`;
  },
  webpack: (config, { dev }) => {
    // Evita corrupção do cache do webpack em dev (erros tipo "Cannot find module './826.js'")
    if (dev) config.cache = false;
    return config;
  },
};

export default nextConfig;
