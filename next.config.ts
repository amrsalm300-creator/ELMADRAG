import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // صور المقالات بتيجي من Sanity
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
    // الصور مابتتغيرش: سنة كاملة كاش بدل ٦٠ ثانية، ومقاسات أقل = تحويلات أقل.
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 1080, 1920],
    imageSizes: [64, 128, 256],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

/*
 * إعدادات حماية على كل الصفحات:
 * - محدش يقدر يعرض الموقع جوه iframe في موقع تاني (حماية من clickjacking).
 * - المتصفح ميخمنش نوع الملفات، وميبعتش الرابط الكامل للمواقع التانية.
 * - الموقع مش محتاج كاميرا ولا مايك ولا موقع جغرافي.
 * - HTTPS إجباري سنتين (من غير preload علشان ده التزام صعب الرجوع فيه).
 */
const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfigWithRedirects: NextConfig = {
  ...nextConfig,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    // مفيش صفحة لكل رياضة لوحدها: أي رابط قديم بيروح لقسم «ألعاب أخرى».
    return [
      { source: "/other-sports/:sport", destination: "/other-sports", permanent: true },
      // الدومين الرسمي من غير www: أي رابط على www.elmadrag.com بيتحوّل لنفس الصفحة على elmadrag.com.
      { source: "/:path*", has: [{ type: "host", value: "www.elmadrag.com" }], destination: "https://elmadrag.com/:path*", permanent: true },
    ];
  },
};

export default nextConfigWithRedirects;
