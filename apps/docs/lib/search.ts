import { createContentHighlighter, type SortedResult } from "fumadocs-core/search"
import { initAdvancedSearch, type AdvancedIndex } from "fumadocs-core/search/server"
import { findPath } from "fumadocs-core/page-tree"
import type { StructuredData } from "fumadocs-core/mdx-plugins"

import { blogSource, changelogSource, source } from "@/lib/source"

/**
 * Site search: the docs, the blog and the changelog in one index.
 *
 * Every result carries its section as the first breadcrumb ("Docs", "Blog",
 * "Changelog"), which the dialog shows above each page hit, and as a tag, so
 * `/api/search?tag=blog` searches one section. (The tags are not offered in the
 * dialog: Fumadocs UI 16.15's default dialog renders its tag footer outside the
 * dialog, at the top of the page.)
 *
 * The full-text engine ranks by term frequency, which buries the page a reader
 * means when the query is a component name: a short list that mentions `Hero`
 * outscores the page that documents it. So the engine finds candidates and
 * `rerank` puts exact matches first, in this order: the page title, a heading,
 * a `@glowitd/ui` import in a code sample, the page description.
 */

/** The section a result belongs to; also its `?tag=` filter value. */
export type SearchTag = "docs" | "blog" | "changelog"

/** What `rerank` needs to know about a page, beyond what the engine returns. */
interface PageFacts {
  url: string
  title: string
  description?: string
  headings: { id: string; content: string }[]
  imports: string[]
  breadcrumbs: string[]
  tag: SearchTag
  structuredData?: StructuredData
}

interface PageLike {
  url: string
  locale?: string
  data: {
    title?: string
    description?: string
    structuredData?: StructuredData
    /** Set by `remarkGlowImports`; Fumadocs MDX puts extra exports here. */
    _exports?: { glowImports?: unknown }
  }
}

function facts(page: PageLike, tag: SearchTag, url: string, breadcrumbs: string[]): PageFacts {
  return {
    url,
    title: page.data.title ?? url,
    description: page.data.description,
    headings: page.data.structuredData?.headings ?? [],
    imports: Array.isArray(page.data._exports?.glowImports)
      ? (page.data._exports.glowImports as string[])
      : [],
    breadcrumbs,
    tag,
    structuredData: page.data.structuredData,
  }
}

/** Same as Fumadocs' default breadcrumbs, with the root renamed to the nav label. */
function docsBreadcrumbs(url: string): string[] {
  const tree = source.getPageTree()
  const path = findPath(tree.children, (node) => node.type === "page" && node.url === url) ?? []
  path.pop()
  const crumbs = ["Docs"]
  for (const node of path) if (typeof node.name === "string" && node.name) crumbs.push(node.name)
  return crumbs
}

function collectPages(): PageFacts[] {
  return [
    ...source.getPages().map((page) => facts(page, "docs", page.url, docsBreadcrumbs(page.url))),
    ...blogSource.getPages().map((page) => facts(page, "blog", page.url, ["Blog"])),
    // There is one changelog page; each release is a section of it, anchored the
    // way `Release` anchors itself (`0.4.0` → `#v0-4-0`).
    ...changelogSource
      .getPages()
      .map((page) =>
        facts(page, "changelog", `/changelog#v${page.data.version.replace(/\./g, "-")}`, [
          "Changelog",
        ]),
      ),
  ]
}

function toIndex(page: PageFacts, structuredData: StructuredData): AdvancedIndex {
  return {
    id: page.url,
    url: page.url,
    title: page.title,
    description: page.description,
    breadcrumbs: page.breadcrumbs,
    tag: page.tag,
    structuredData,
  }
}

function buildIndexes(pages: PageFacts[]): AdvancedIndex[] {
  return pages.map((page) => {
    const { structuredData } = page
    if (!structuredData) throw new Error(`No structured data for ${page.url}`)
    // A changelog entry is a section of /changelog, so its headings (if it ever
    // has any) cannot be anchors of their own; fold them into plain text.
    if (page.tag === "changelog") {
      return toIndex(page, {
        headings: [],
        contents: [
          ...structuredData.headings.map((h) => ({ heading: undefined, content: h.content })),
          ...structuredData.contents.map((c) => ({ ...c, heading: undefined })),
        ],
      })
    }
    return toIndex(page, structuredData)
  })
}

const pages = collectPages()
const byUrl = new Map(pages.map((page) => [page.url, page]))
const indexes = buildIndexes(pages)

// Two engines over the same documents. The strict one requires every word of
// the query, which is what keeps "sign-in" from matching every "in" on the
// site; the loose one answers only when the strict one finds nothing, so a
// query with a word the site never uses ("primary vs brand") still returns
// something.
const strict = initAdvancedSearch({ indexes, search: { threshold: 0 } })
const loose = initAdvancedSearch({ indexes })

/** Lowercase words, split on anything that is not a letter or digit. */
function words(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
}

/** `SignInForm` → sign, in, form. */
function identifierWords(name: string): string[] {
  return words(name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z])([A-Z][a-z])/g, "$1 $2"))
}

function containsAll(haystack: string[], needles: string[]) {
  return needles.length > 0 && needles.every((word) => haystack.includes(word))
}

const Tier = { title: 0, heading: 1, import: 2, description: 3, engine: 4 } as const

interface Match {
  tier: number
  heading?: { id: string; content: string }
  importName?: string
}

function match(page: PageFacts, query: string[]): Match {
  if (containsAll(words(page.title), query)) return { tier: Tier.title }
  const heading = page.headings.find((h) => containsAll(words(h.content), query))
  if (heading) return { tier: Tier.heading, heading }
  const compact = query.join("")
  const importName = page.imports.find(
    (name) => name.toLowerCase() === compact || containsAll(identifierWords(name), query),
  )
  if (importName) return { tier: Tier.import, importName }
  if (page.description && containsAll(words(page.description), query))
    return { tier: Tier.description }
  return { tier: Tier.engine }
}

/** The engine's flat list, split back into one group per page. */
function groups(results: SortedResult[]): SortedResult[][] {
  const out: SortedResult[][] = []
  for (const result of results) {
    if (result.type === "page" || out.length === 0) out.push([result])
    else out[out.length - 1].push(result)
  }
  return out
}

export function rerank(
  query: string,
  results: SortedResult[],
  tags: string[] = [],
): SortedResult[] {
  const terms = words(query)
  const highlighter = createContentHighlighter(query)
  const ranked = groups(results).map((group, order) => ({ group, order, url: group[0].url }))
  const seen = new Set(ranked.map((entry) => entry.url))

  // Exact matches the engine missed: a name that only occurs in a code sample.
  for (const page of pages) {
    if (seen.has(page.url) || (tags.length > 0 && !tags.includes(page.tag))) continue
    if (match(page, terms).tier < Tier.description) {
      ranked.push({
        url: page.url,
        order: Number.POSITIVE_INFINITY,
        group: [
          {
            id: page.url,
            type: "page",
            url: page.url,
            content: highlighter.highlightMarkdown(page.title),
            breadcrumbs: page.breadcrumbs,
          },
        ],
      })
    }
  }

  const scored = ranked.map((entry) => {
    const page = byUrl.get(entry.url)
    const found = page ? match(page, terms) : { tier: Tier.engine }
    const group = [...entry.group]
    // Make sure the reason a page ranked first is visible under it.
    if (page && found.heading) {
      const url = `${page.url}#${found.heading.id}`
      if (!group.some((r) => r.url === url && r.type === "heading")) {
        group.splice(1, 0, {
          id: `${url}-match`,
          type: "heading",
          url,
          content: highlighter.highlightMarkdown(found.heading.content),
        })
      }
    } else if (page && found.importName && group.length === 1) {
      group.push({
        id: `${page.url}-import-${found.importName}`,
        type: "text",
        url: page.url,
        content: highlighter.highlightMarkdown(`Code sample imports ${found.importName}`),
      })
    }
    return { ...entry, group, tier: found.tier }
  })

  scored.sort((a, b) => a.tier - b.tier || a.order - b.order)
  return scored.flatMap((entry) => entry.group)
}

export async function search(
  query: string,
  options: { tag?: string[]; limit?: number } = {},
): Promise<SortedResult[]> {
  let results = await strict.search(query, { tag: options.tag })
  if (results.length === 0) results = await loose.search(query, { tag: options.tag })
  const ranked = rerank(query, results, options.tag)
  return options.limit ? ranked.slice(0, options.limit) : ranked
}
