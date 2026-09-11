import { createMDX } from "fumadocs-mdx/next"

const withMDX = createMDX()

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ["@glow/ui"],
  experimental: { optimizePackageImports: ["@glow/ui", "lucide-react"] },
}

export default withMDX(config)
