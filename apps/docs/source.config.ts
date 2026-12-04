import { defineConfig, defineDocs, metaSchema } from "fumadocs-mdx/config"
import { z } from "zod"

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
    // Shiki, with a theme per colour scheme. `defaultColor: false` makes it emit
    // --shiki-light / --shiki-dark custom properties on every token instead of a
    // baked-in colour; `@glowitd/ui/fumadocs.css` binds those to the active theme.
    // So a block is highlighted once, at build time, and serves both themes with
    // no client-side re-render and no flash on toggle.
    rehypeCodeOptions: {
      // The "-default" variants, which are GitHub's current palettes: the older
      // "github-light" puts red keywords and orange parameters below 4.5:1 on
      // the code surface; "github-light-default" clears it.
      themes: { light: "github-light-default", dark: "github-dark-default" },
      defaultColor: false,
      inline: "tailing-curly-colon",
    },
  },
})
