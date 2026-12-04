import { defineConfig, defineDocs, metaSchema } from "fumadocs-mdx/config"
import { z } from "zod"

import { remarkGlowImports } from "./lib/remark-glow-imports"

/**
 * Frontmatter is declared here rather than by extending Fumadocs'
 * `frontmatterSchema`. That schema carries an `_openapi` field whose recursive
 * JSON type makes TypeScript give up with "type instantiation is excessively
 * deep" as soon as you `.extend()` it under zod 4. We do not use the OpenAPI
 * integration, so restating the three fields we care about is both cheaper to
 * compile and clearer to read.
 */
const base = {
  title: z.string(),
  description: z.string().optional(),
  /** Render without the table of contents column. */
  full: z.boolean().optional(),
}

/** Developer documentation. */
export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    // `page.data.lastModified`, from each file's last commit. Needs full git
    // history at build time: on Vercel, set VERCEL_DEEP_CLONE=true, or pages
    // untouched in the shallow clone's commits show no date.
    lastModified: true,
    schema: z.object({
      ...base,
      /** Sidebar and page badge: "New", "Beta", "Deprecated". */
      badge: z.string().optional(),
      /** Section label above the page title. */
      eyebrow: z.string().optional(),
    }),
  },
  meta: { schema: metaSchema },
})

/** Blog posts. */
export const blog = defineDocs({
  dir: "content/blog",
  docs: {
    schema: z.object({
      ...base,
      date: z.string(),
      category: z.string().optional(),
      authors: z.array(z.string()).default([]),
      readingTime: z.string().optional(),
      tags: z.array(z.string()).default([]),
    }),
  },
})

/** Release notes. */
export const changelog = defineDocs({
  dir: "content/changelog",
  docs: {
    schema: z.object({
      ...base,
      version: z.string(),
      date: z.string(),
      kind: z.enum(["major", "minor", "patch", "prerelease"]).default("minor"),
    }),
  },
})

export default defineConfig({
  mdxOptions: {
    // Lets search find a component that only appears in a code sample.
    remarkPlugins: [remarkGlowImports],
    valueToExport: ["glowImports"],
    // Shiki, with a theme per colour scheme. `defaultColor: false` makes it emit
    // --shiki-light / --shiki-dark custom properties on every token instead of a
    // baked-in colour; `@glowitd/ui/fumadocs.css` binds those to the active theme.
    // So a block is highlighted once, at build time, and serves both themes with
    // no client-side re-render and no flash on toggle.
    rehypeCodeOptions: {
      themes: { light: "github-light", dark: "github-dark-default" },
      defaultColor: false,
      inline: "tailing-curly-colon",
    },
  },
})
