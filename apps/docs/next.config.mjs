import { mkdirSync } from "node:fs"
import { createMDX } from "fumadocs-mdx/next"

const withMDX = createMDX()

// `lib/remark-preview.ts` writes each `<ComponentPreview>` sample to
// `.previews/` while the MDX compiles, and the page imports it from there.
// From Next.js 16.4, Turbopack does not see files in a folder that was missing
// when the build started, so a clean build fails with "Module not found". The
// folder is created here, before Turbopack starts.
mkdirSync(new URL(".previews", import.meta.url), { recursive: true })

/** `Accept` asks for Markdown, e.g. `curl -H "Accept: text/markdown"`. */
const wantsMarkdown = [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }]

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ["@glowitd/ui"],
  experimental: { optimizePackageImports: ["@glowitd/ui", "lucide-react"] },
  // `next dev` otherwise writes `AGENTS.md` and `CLAUDE.md` into this app when
  // it detects a coding agent. The repo's own instructions live at the root.
  agentRules: false,
  // Docs pages that moved. Keep old URLs working for links already out there.
  redirects() {
    return [
      { source: "/docs/api-example", destination: "/docs/example-http-endpoint", permanent: true },
    ]
  },

  /**
   * The Markdown twin of every page lives under `/llms.mdx/…` (see
   * `app/llms.mdx`). These rewrites put it at the page's own URL: append `.mdx`
   * or `.md`, or send `Accept: text/markdown` to the HTML URL. `beforeFiles`, so
   * they win over the `/docs/[[...slug]]` page.
   */
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/docs.:ext(mdx|md)", destination: "/llms.mdx/docs" },
        { source: "/docs/:path*.:ext(mdx|md)", destination: "/llms.mdx/docs/:path*" },
        { source: "/blog/:slug.:ext(mdx|md)", destination: "/llms.mdx/blog/:slug" },
        { source: "/changelog.:ext(mdx|md)", destination: "/llms.mdx/changelog" },
        { source: "/docs", has: wantsMarkdown, destination: "/llms.mdx/docs" },
        { source: "/docs/:path*", has: wantsMarkdown, destination: "/llms.mdx/docs/:path*" },
        { source: "/blog/:slug", has: wantsMarkdown, destination: "/llms.mdx/blog/:slug" },
        { source: "/changelog", has: wantsMarkdown, destination: "/llms.mdx/changelog" },
      ],
      // The registry index is written once, as /r/index.json. Serve it under the
      // conventional registry.json name, and at /r itself, rather than emit copies.
      afterFiles: [
        { source: "/r", destination: "/r/index.json" },
        { source: "/r/registry.json", destination: "/r/index.json" },
      ],
    }
  },
}

export default withMDX(config)
