import { rssResponse } from "@/lib/feed"
import { site } from "@/lib/site"
import { blogSource } from "@/lib/source"

/** Built once at build time: the content only changes with a deploy. */
export const dynamic = "force-static"

export function GET() {
  return rssResponse({
    title: `${site.name} blog`,
    description: "Notes on the design system — why it works the way it does.",
    path: "/blog",
    self: "/blog/feed.xml",
    items: blogSource.getPages().map((post) => ({
      title: post.data.title,
      description: post.data.description,
      path: post.url,
      date: post.data.date,
    })),
  })
}
