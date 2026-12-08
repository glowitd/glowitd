import type { NextConfig } from "next"

// A regression guard, not a site. `create-next-app` 16.5 turns `cacheComponents`
// on, and a prerender with it on fails the build when a component reads the
// clock or `Math.random()` while rendering, or a page reads `searchParams`
// outside `<Suspense>`. Each page here renders Glow components that once did
// one of those, so `pnpm check:cache-components` fails if one does again.
const nextConfig: NextConfig = {
  cacheComponents: true,
  transpilePackages: ["@glowitd/ui"],
  experimental: { optimizePackageImports: ["@glowitd/ui", "lucide-react"] },
  // `next build` otherwise writes `AGENTS.md` and `CLAUDE.md` into this app when
  // it detects a coding agent.
  agentRules: false,
}

export default nextConfig
