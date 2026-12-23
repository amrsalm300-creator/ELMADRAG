import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // صور المقالات بتيجي من Sanity
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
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

const nextConfigWithRedirects: NextConfig = {
  ...nextConfig,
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
