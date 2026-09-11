import { createMDX } from "fumadocs-mdx/next"

const withMDX = createMDX()

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ["@glowitd/ui"],
  experimental: { optimizePackageImports: ["@glowitd/ui", "lucide-react"] },
}

export default withMDX(config)
