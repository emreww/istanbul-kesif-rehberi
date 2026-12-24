import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    agentUpgrade: "security",
  },
  // Eski şifre sıfırlama adresleri: gönderilmiş e-postalardaki bağlantılar da çalışsın
  async redirects() {
    return ["/reset-password", "/sifre-guncelle"].map((source) => ({
      source,
      destination: "/password-reset",
      permanent: false,
    }));
  },
};

export default nextConfig;