import { absolute, markdownResponse, pageBody } from "@/lib/markdown"
import { getReleases } from "@/lib/source"

/** Every release as one Markdown document, newest first, at `/changelog.mdx`. */
export const dynamic = "force-static"

export async function GET() {
  const releases = await Promise.all(
    getReleases().map(async (release) => {
      const summary = release.data.description ? `\n\n${release.data.description}` : ""
      return `## ${release.data.version} (${release.data.date})${summary}\n\n${await pageBody(release)}`
    })
  )
  return markdownResponse(
    `# Changelog\n\nSource: ${absolute("/changelog")}\n\nEvery Glow release, newest first.\n\n${releases.join("\n\n")}\n`
  )
}
