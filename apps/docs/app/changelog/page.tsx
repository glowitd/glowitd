import Link from "next/link"
import { Changelog, Prose, Release } from "@glowitd/ui"

import { baseOptions } from "@/app/layout.config"
import { SiteLayout } from "@/components/site-layout"
import { pageMetadata } from "@/lib/metadata"
import { changelogSource } from "@/lib/source"
import { getMDXComponents } from "@/mdx-components"

export const metadata = pageMetadata({
  title: "Changelog",
  description: "Every Glow release.",
  path: "/changelog",
})

/** Semver descending, so the newest release is first. */
function compareVersions(a: string, b: string) {
  const parse = (v: string) => v.split(".").map((part) => Number.parseInt(part, 10) || 0)
  const [aMajor, aMinor, aPatch] = parse(a)
  const [bMajor, bMinor, bPatch] = parse(b)
  return bMajor - aMajor || bMinor - aMinor || bPatch - aPatch
}

export default function ChangelogPage() {
  const releases = changelogSource
    .getPages()
    .sort((a, b) => compareVersions(a.data.version, b.data.version))

  return (
    <SiteLayout {...baseOptions}>
      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
        <header className="mb-12 flex flex-col gap-2">
          <p className="eyebrow text-brand">Releases</p>
          <h1 className="text-3xl font-semibold tracking-tight">Changelog</h1>
          <p className="text-fd-muted-foreground text-pretty">
            Every version of Glow, newest first. Generated from the commits in each
            release — see{" "}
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
