/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // proxy.ts mencocokkan /api/admin/*, jadi Next mem-buffer body request di
    // memori (default 10MB) — naikkan agar upload sampai batas 100MB tetap utuh.
    proxyClientMaxBodySize: 101 * 1024 * 1024,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.google.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "**.supabase.in",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "**.blob.vercel-storage.com",
        pathname: "**",
      },
    ],
  },
  sassOptions: {
    compiler: "modern",
    silenceDeprecations: ["legacy-js-api"],
  },
};

export default nextConfig;
