import { createMDX } from "fumadocs-mdx/next"

const withMDX = createMDX()

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ["@glowitd/ui"],
  experimental: { optimizePackageImports: ["@glowitd/ui", "lucide-react"] },
  // The registry index is written once, as /r/index.json. Serve it under the
  // conventional registry.json name, and at /r itself, rather than emit copies.
  rewrites: async () => [
    { source: "/r", destination: "/r/index.json" },
    { source: "/r/registry.json", destination: "/r/index.json" },
  ],
}

export default withMDX(config)
