import { site } from "@/lib/site"

export type FeedItem = {
  title: string
  description?: string
  /** Path from the site root. */
  path: string
  /** ISO date, e.g. `2026-12-04`. */
  date: string
}

const escape = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")

/**
 * An RSS 2.0 feed, as a Response. Written by hand rather than with a feed
 * library: two feeds of a handful of items each do not justify a dependency.
 * Items are listed newest first.
 */
export function rssResponse(feed: {
  title: string
  description: string
  /** The page the feed mirrors, e.g. `/blog`. */
  path: string
  /** The feed's own path, e.g. `/blog/feed.xml`. */
  self: string
  items: FeedItem[]
}) {
  const url = (path: string) => new URL(path, site.url).toString()
  // Same-day items (several releases cut on one day) fall back to the title,
  // compared numerically so "0.10.0" sorts above "0.9.0".
  const items = [...feed.items].sort(
    (a, b) =>
      b.date.localeCompare(a.date) || b.title.localeCompare(a.title, "en", { numeric: true })
  )

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(feed.title)}</title>
    <link>${url(feed.path)}</link>
    <description>${escape(feed.description)}</description>
    <language>en</language>
    <atom:link href="${url(feed.self)}" rel="self" type="application/rss+xml" />
${items
  .map(
    (item) => `    <item>
      <title>${escape(item.title)}</title>
      <link>${url(item.path)}</link>
      <guid isPermaLink="true">${url(item.path)}</guid>
      <pubDate>${new Date(item.date).toUTCString()}</pubDate>${
        item.description ? `\n      <description>${escape(item.description)}</description>` : ""
      }
    </item>`
  )
  .join("\n")}
  </channel>
</rss>
`

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  })
}
