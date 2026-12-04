import { notFound } from "next/navigation"

import { markdownResponse, pageMarkdown } from "@/lib/markdown"
import { blogSource } from "@/lib/source"

/** One blog post as Markdown, at `/blog/<slug>.mdx`. */
export const dynamic = "force-static"

export async function GET(_request: Request, ctx: RouteContext<"/llms.mdx/blog/[slug]">) {
  const { slug } = await ctx.params
  const page = blogSource.getPage([slug])
  if (!page) notFound()
  const meta = `Published ${page.data.date}${page.data.authors.length ? ` by ${page.data.authors.join(", ")}` : ""}.`
  const markdown = await pageMarkdown(page)
  return markdownResponse(markdown.replace(/\n\n/, `\n\n${meta}\n\n`))
}

export function generateStaticParams() {
  return blogSource.getPages().map((page) => ({ slug: page.slugs[0] }))
}
