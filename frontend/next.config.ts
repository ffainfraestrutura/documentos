import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Standard config options here */

  trailingSlash: false, // 🔴 ESSENCIAL
  output: 'standalone',
  // No longer inside "experimental" in v16
  allowedDevOrigins: ['10.17.0.2', '100.116.24.77'],
};

export default nextConfig;