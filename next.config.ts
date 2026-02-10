import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { dev }) => {
    // Evita corrupção do cache do webpack em dev (erros tipo "Cannot find module './826.js'")
    if (dev) config.cache = false;
    return config;
  },
};

export default nextConfig;
