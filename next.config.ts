import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ghost permalinks end in a slash (/my-post/). Keep URL parity so the 2,000-post archive
  // and its inbound links/SEO are untouched by the migration.
  trailingSlash: true,
  poweredByHeader: false,
  // Images are resized by Ghost, not by Next (see src/lib/image-loader.ts) — so no on-demand encoding on our server.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
  async redirects() {
    return [
      // Old Ghost date-based permalinks: /2025/06/26/my-post/ -> /my-post/
      {
        source: "/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug",
        destination: "/:slug/",
        permanent: true,
      },
      // Short links used in the Ghost navigation that resolve to differently-slugged pages
      { source: "/about", destination: "/about-us/", permanent: true },
      { source: "/contact", destination: "/contact-us-2/", permanent: true },
      { source: "/privacy", destination: "/privacy-policy/", permanent: true },
      { source: "/newsletter", destination: "/subscribe/", permanent: true },
      { source: "/weekly", destination: "/tag/weekly/", permanent: true },
      { source: "/dac", destination: "/dac-faq/", permanent: true },
      { source: "/partners", destination: "/about-us/", permanent: true },
    ];
  },
};

export default nextConfig;
