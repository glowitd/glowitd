import Link from "next/link"
import { Changelog, Prose, Release } from "@glowitd/ui"

import { baseOptions } from "@/app/layout.config"
import { SiteLayout } from "@/components/site-layout"
import { pageMetadata } from "@/lib/metadata"
import { getReleases } from "@/lib/source"
import { getMDXComponents } from "@/mdx-components"

export const metadata = pageMetadata({
  title: "Changelog",
  description: "Every Glow release.",
  path: "/changelog",
})

export default function ChangelogPage() {
  const releases = getReleases()

  return (
    <SiteLayout {...baseOptions}>
      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
        <header className="mb-12 flex flex-col gap-2">
          <p className="eyebrow text-brand">Releases</p>
          <h1 className="text-3xl font-semibold tracking-tight">Changelog</h1>
          <p className="text-fd-muted-foreground text-pretty">
            Every version of Glow, newest first. From 0.4.0, each entry is drafted from
            the release&apos;s commit messages and then edited by hand; earlier entries were
            written by hand. See{" "}
            <Link href="/docs/versioning" className="text-brand underline underline-offset-4">
              versioning
            </Link>{" "}
            for what the numbers mean.
          </p>
        </header>

        <Changelog>
          {releases.map((release, index) => {
            const MDX = release.data.body
            return (
              <Release
                key={release.url}
                version={release.data.version}
                kind={release.data.kind}
                latest={index === 0}
                summary={release.data.description}
                date={
                  <time dateTime={release.data.date}>
                    {new Date(release.data.date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                }
              >
                <Prose size="sm" full>
                  <MDX components={getMDXComponents()} />
                </Prose>
              </Release>
            )
          })}
        </Changelog>
      </main>
    </SiteLayout>
  )
}
