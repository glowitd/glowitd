import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { PostHeader, Prose } from "@glowitd/ui"

import { baseOptions } from "@/app/layout.config"
import { SiteLayout } from "@/components/site-layout"
import { pageMetadata } from "@/lib/metadata"
import { blogSource } from "@/lib/source"
import { getMDXComponents } from "@/mdx-components"

export default async function BlogPost(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const page = blogSource.getPage([slug])
  if (!page) notFound()

  const MDX = page.data.body

  return (
    <SiteLayout {...baseOptions}>
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
        <Link
          href="/blog"
          className="text-fd-muted-foreground hover:text-fd-foreground mb-8 inline-flex items-center gap-1.5 text-sm no-underline transition-colors"
        >
          <ArrowLeftIcon className="size-3.5" />
          All posts
        </Link>

        <PostHeader
          category={page.data.category}
          title={page.data.title}
          description={page.data.description}
          tags={page.data.tags}
          authors={page.data.authors.map((name) => ({ name }))}
          date={
            <time dateTime={page.data.date}>
              {new Date(page.data.date).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          }
          readingTime={page.data.readingTime}
        />

        <Prose size="lg" className="mt-10">
          <MDX components={getMDXComponents()} />
        </Prose>
      </main>
    </SiteLayout>
  )
}

export function generateStaticParams() {
  return blogSource.getPages().map((page) => ({ slug: page.slugs[0] }))
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const page = blogSource.getPage([slug])
  if (!page) notFound()
  const metadata = pageMetadata({
    title: page.data.title,
    description: page.data.description,
    path: page.url,
    image: `/og/blog/${slug}/image.png`,
    type: "article",
  })
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: page.data.date,
      authors: page.data.authors,
      tags: page.data.tags,
    },
  }
}
