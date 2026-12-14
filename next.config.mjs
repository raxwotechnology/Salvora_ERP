const nextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["express", "mongoose", "multer"],
  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  async rewrites() {
    return [
      { source: "/robots.txt", destination: "/api/robots.txt" },
      { source: "/sitemap.xml", destination: "/api/sitemap.xml" },
      { source: "/uploads/:path*", destination: "/api/uploads/:path*" },
    ];
  },
};

export default nextConfig;
