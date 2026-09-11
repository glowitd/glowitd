/**
 * Everything about Glow's public identity, in one place.
 *
 * These are the only strings that change when the project moves to its real
 * GitHub owner and domain. The registry URL is *not* here — it is baked into
 * the generated registry JSON at build time from `GLOW_REGISTRY_URL`, so that
 * a preview deployment advertises itself rather than production.
 */
export const site = {
  name: "Glow",
  tagline: "One system, every app",
  description:
    "An open-source design system for Next.js App Router apps, built on Tailwind CSS and shadcn/ui.",

  /** Canonical production origin. Used for metadata and the registry docs. */
  url: "https://glowitd.dev",

  github: "https://github.com/glowitd/glow",
  npm: "https://www.npmjs.com/package/@glowitd/ui",

  /** The npm package apps install. */
  package: "@glowitd/ui",
} as const

/** The registry URL shown in the docs. Matches what `registry:build` emits. */
export const registryUrl = process.env.NEXT_PUBLIC_REGISTRY_URL ?? site.url
