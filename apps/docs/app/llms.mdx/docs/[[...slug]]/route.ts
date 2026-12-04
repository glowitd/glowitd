import { notFound } from "next/navigation"

import { markdownResponse, pageMarkdown } from "@/lib/markdown"
import { source } from "@/lib/source"

/**
 * One docs page as Markdown. Reached by rewrite from `/docs/<slug>.mdx` (and
 * `.md`), or from `/docs/<slug>` with `Accept: text/markdown` — see
 * `next.config.mjs`. Prerendered for every page.
 */
export const dynamic = "force-static"

export async function GET(_request: Request, ctx: RouteContext<"/llms.mdx/docs/[[...slug]]">) {
  const { slug } = await ctx.params
  const page = source.getPage(slug)
  if (!page) notFound()
  return markdownResponse(await pageMarkdown(page))
}

export function generateStaticParams() {
  return source.generateParams()
}
