import { notFound } from "next/navigation"
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/page"
import { Badge } from "@glowitd/ui"

import { getMDXComponents } from "@/mdx-components"
import { pageMetadata } from "@/lib/metadata"
import { site } from "@/lib/site"
import { source } from "@/lib/source"

export default async function Page(props: { params: Promise<{ slug?: string[] }> }) {
  const params = await props.params
  const page = source.getPage(params.slug)
  if (!page) notFound()

  const MDX = page.data.body

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      // Both tables of contents are labelled navigation landmarks.
      tableOfContent={{
        style: "clerk",
        container: { role: "navigation", "aria-label": "On this page" },
      }}
      tableOfContentPopover={{
        container: { role: "navigation", "aria-label": "On this page" },
      }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <DocsTitle>{page.data.title}</DocsTitle>
        {page.data.badge ? <Badge variant="muted">{page.data.badge}</Badge> : null}
      </div>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  )
}

export function generateStaticParams() {
  return source.generateParams()
}

export async function generateMetadata(props: { params: Promise<{ slug?: string[] }> }) {
  const params = await props.params
  const page = source.getPage(params.slug)
  if (!page) notFound()
  return pageMetadata({
    // The index page is titled after the product, which the "· Glow" template
    // would repeat ("Glow · Glow").
    title: page.data.title === site.name ? "Documentation" : page.data.title,
    description: page.data.description,
    path: page.url,
    image: ["/og/docs", ...page.slugs, "image.png"].join("/"),
    type: "article",
  })
}
