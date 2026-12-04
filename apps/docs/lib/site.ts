/**
 * Everything about Glow's public identity, in one place.
 *
 * These are the only strings that change when the project moves to its real
 * GitHub owner. The production host is not written here: it is the `homepage`
 * of packages/ui/package.json, which the registry build reads too, so changing
 * that one field moves both the site metadata and every registry URL.
 */
// Read at build time from the package that actually gets published, so the
// version shown on the site cannot drift from the one on npm.
import pkg from "../../../packages/ui/package.json" with { type: "json" }

export const site = {
  name: "Glow",
  tagline: "One system, every app",
  description:
    "An open-source design system for Next.js App Router apps, built on Tailwind CSS and shadcn/ui.",

  /** Canonical production origin: `homepage` in packages/ui/package.json. */
  url: pkg.homepage.replace(/\/+$/, ""),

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

/**
 * The origin the registry commands in the docs point at. Matches what
 * `registry:build` emits: both default to `site.url`, and both honour
 * `GLOW_REGISTRY_URL`, so one variable moves the JSON and the docs together.
 * `NEXT_PUBLIC_REGISTRY_URL` overrides the docs alone.
 *
 * Read it in Server Components only: `GLOW_REGISTRY_URL` is not exposed to the
 * browser, so a client component would fall back to production.
 */
export const registryUrl = (
  process.env.NEXT_PUBLIC_REGISTRY_URL ||
  process.env.GLOW_REGISTRY_URL ||
  site.url
).replace(/\/+$/, "")

/** The full URL of one registry item, e.g. `registryItemUrl("button")`. */
export const registryItemUrl = (name: string) => `${registryUrl}/r/${name}.json`
