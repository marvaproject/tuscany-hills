import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      { source: '/admin', destination: '/dashboard/admin' },
      { source: '/admin/customers', destination: '/dashboard/admin/customers' },
      { source: '/admin/marketings', destination: '/dashboard/admin/marketings' },
      { source: '/admin/units', destination: '/dashboard/admin/units' },
      { source: '/admin/bookings', destination: '/dashboard/admin/bookings' },
      { source: '/marketing', destination: '/dashboard/marketing' },
      { source: '/marketing/customers', destination: '/dashboard/marketing/customers' },
      { source: '/marketing/follow-ups', destination: '/dashboard/marketing/follow-ups' },
      { source: '/marketing/bookings', destination: '/dashboard/marketing/bookings' },
      { source: '/admin/history', destination: '/dashboard/admin/history' },
    ];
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

export default nextConfig;
