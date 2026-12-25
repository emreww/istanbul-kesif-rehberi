import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

function originOf(url: string | undefined): string {
  try {
    return url ? new URL(url).origin : "";
  } catch {
    return "";
  }
}

const supabase = originOf(process.env.NEXT_PUBLIC_SUPABASE_URL);
const umami = originOf(process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL);

// Tarayıcıdan yeni bir dış servise istek atılacaksa adresi connect-src'ye eklenmeli.
// script-src 'unsafe-inline': Next'in satır içi betikleri için; nonce tüm sayfaları dinamik yapardı.
const csp = [
  ["default-src", "'self'"],
  ["script-src", "'self'", "'unsafe-inline'", isDev && "'unsafe-eval'", umami],
  ["style-src", "'self'", "'unsafe-inline'"],
  ["img-src", "'self'", "data:", "blob:", "https:"],
  ["media-src", "'self'", "blob:", "https:"],
  ["font-src", "'self'", "data:"],
  [
    "connect-src",
    "'self'",
    supabase,
    supabase.replace(/^http/, "ws"),
    umami,
    "https://routing.openstreetmap.de",
    "https://api.open-meteo.com",
    isDev && "ws:",
  ],
  ["worker-src", "'self'", "blob:"],
  ["object-src", "'none'"],
  ["frame-src", "'none'"],
  ["frame-ancestors", "'none'"],
  ["base-uri", "'self'"],
  ["form-action", "'self'"],
]
  .map((directive) => directive.filter(Boolean).join(" "))
  .join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=()" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  experimental: {
    agentUpgrade: "security",
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Eski şifre sıfırlama adresleri: gönderilmiş e-postalardaki bağlantılar da çalışsın
  async redirects() {
    return [
      ...["/reset-password", "/sifre-guncelle"].map((source) => ({
        source,
        destination: "/password-reset",
        permanent: false,
      })),
      // Next sorgu parametrelerini hedefe kendisi taşır
      { source: "/route", destination: "/rota", permanent: true },
      { source: "/route/:path*", destination: "/rota/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
