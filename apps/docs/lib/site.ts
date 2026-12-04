/**
 * Everything about Glow's public identity, in one place.
 *
 * These are the only strings that change when the project moves to its real
 * GitHub owner and domain. The registry URL is *not* here — it is baked into
 * the generated registry JSON at build time from `GLOW_REGISTRY_URL`, so that
 * a preview deployment advertises itself rather than production.
 */
// Read at build time from the package that actually gets published, so the
// version shown on the site cannot drift from the one on npm.
import pkg from "../../../packages/ui/package.json" with { type: "json" }

export const site = {
  name: "Glow",
  tagline: "One system, every app",
  description:
    "An open-source design system for Next.js App Router apps, built on Tailwind CSS and shadcn/ui.",

  /** Canonical production origin. Used for metadata and the registry docs. */
  url: "https://glowitd.dev",

  github: "https://github.com/glowitd/glowitd",
  npm: "https://www.npmjs.com/package/@glowitd/ui",

  /**
   * Hosted Storybook. Unset until it has a host that resolves (#13); the header
   * link only renders when `NEXT_PUBLIC_STORYBOOK_URL` is set.
   */
  storybook: process.env.NEXT_PUBLIC_STORYBOOK_URL || undefined,

  /** The npm package apps install. */
  package: "@glowitd/ui",

  /** The current release. Comes from packages/ui/package.json. */
  version: pkg.version,
} as const

/** `site.github` split into the owner and repo that GitHub URLs are built from. */
const [owner, repo] = new URL(site.github).pathname.split("/").filter(Boolean)
export const githubRepo = { owner, repo, branch: "main" } as const

/** The registry URL shown in the docs. Matches what `registry:build` emits. */
export const registryUrl = process.env.NEXT_PUBLIC_REGISTRY_URL ?? site.url
