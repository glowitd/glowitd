import { rssResponse } from "@/lib/feed"
import { site } from "@/lib/site"
import { changelogSource } from "@/lib/source"

/** Built once at build time: the content only changes with a deploy. */
export const dynamic = "force-static"

export function GET() {
  return rssResponse({
    title: `${site.name} releases`,
    description: `Every ${site.name} release.`,
    path: "/changelog",
    self: "/changelog/feed.xml",
    items: changelogSource.getPages().map((release) => ({
      title: `${site.name} ${release.data.version}`,
      description: release.data.description,
      // Each release is a section on the one changelog page; the id is the
      // one `Release` renders (v0.4.0 → #v0-4-0).
      path: `/changelog#v${release.data.version.replace(/\./g, "-")}`,
      date: release.data.date,
    })),
  })
}
