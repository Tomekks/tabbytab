import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old addresses forward straight to Songs, one step each. Query strings
  // (?song=) carry over. Temporary, not permanent: "/" goes to Exercises later,
  // and browsers remember permanent forwards.
  async redirects() {
    return [
      { source: "/", destination: "/songs", permanent: false },
      { source: "/studio", destination: "/songs", permanent: false },
      { source: "/songs/:id", destination: "/songs?song=:id", permanent: false },
    ];
  },
};

export default nextConfig;
