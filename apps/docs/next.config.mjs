import { createMDX } from "fumadocs-mdx/next"

const withMDX = createMDX()

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ["@glowitd/ui"],
  experimental: { optimizePackageImports: ["@glowitd/ui", "lucide-react"] },
  // Docs pages that moved. Keep old URLs working for links already out there.
  redirects() {
    return [
      { source: "/docs/api-example", destination: "/docs/example-http-endpoint", permanent: true },
    ]
  },
}

export default withMDX(config)
