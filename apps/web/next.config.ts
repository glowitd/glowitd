import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // @glow/ui ships TypeScript source, so Next compiles it as part of the app.
  transpilePackages: ["@glow/ui"],
  experimental: {
    optimizePackageImports: ["@glow/ui", "lucide-react"],
  },
}

export default nextConfig
