import Link from "next/link"
import { PostListItem } from "@glowitd/ui"

import { baseOptions } from "@/app/layout.config"
import { SiteLayout } from "@/components/site-layout"
import { pageMetadata } from "@/lib/metadata"
import { blogSource } from "@/lib/source"

export const metadata = pageMetadata({
  title: "Blog",
  description: "Notes on the design system — why it works the way it does.",
  path: "/blog",
})

export default function BlogIndex() {
  const posts = blogSource
    .getPages()
    .sort((a, b) => b.data.date.localeCompare(a.data.date))

  return (
    <SiteLayout {...baseOptions}>
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
        <header className="mb-10 flex flex-col gap-2">
          <p className="eyebrow text-brand">Writing</p>
          <h1 className="text-3xl font-semibold tracking-tight">Blog</h1>
          <p className="text-fd-muted-foreground text-pretty">
            Why the system works the way it does, and what we got wrong on the way.
          </p>
        </header>

        <div className="flex flex-col">
          {posts.map((post) => (
            <PostListItem
              key={post.url}
              href={post.url}
              title={post.data.title}
              description={post.data.description}
              category={post.data.category}
              authors={post.data.authors.map((name) => ({ name }))}
              date={
                <time dateTime={post.data.date}>
                  {new Date(post.data.date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
              }
              readingTime={post.data.readingTime}
            />
          ))}
        </div>
      </main>
    </SiteLayout>
  )
}
