import type { NextConfig } from "next";

// Pré-visualizações (ramos que não são "main") usam sempre o projeto Supabase de TESTES.
const testEnv = process.env.VERCEL_ENV === "preview"
  ? {
      NEXT_PUBLIC_SUPABASE_URL: "https://xetpfxlcscvhrmnllucd.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_bRv72eEnxIUbjOExrJx_dQ_gbQD2tUc",
      NEXT_PUBLIC_TEST_ENV: "1",
    }
  : undefined;
if (testEnv) Object.assign(process.env, testEnv);

const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: testEnv,
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
  ],
};

export default nextConfig;
