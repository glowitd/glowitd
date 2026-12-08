import { flattenTree } from "fumadocs-core/page-tree"

import { absolute, markdownResponse, pageMarkdown } from "@/lib/markdown"
import { site } from "@/lib/site"
import { source } from "@/lib/source"

/** Every docs page as Markdown, in one file, for agents that want it all at once. */
export const dynamic = "force-static"

export async function GET() {
  // Sidebar order, so the file reads front to back like the site.
  const pages = await Promise.all(
    flattenTree(source.pageTree.children)
      .map((item) => source.getNodePage(item))
      .filter((page) => page !== undefined)
      .map((page) => pageMarkdown(page))
  )
  const header = [
    `# ${site.name} documentation`,
    `> ${site.description} Package: \`${site.package}\` ${site.version}.`,
    `The agent contract is not repeated here; read ${absolute("/AGENTS.md")}.`,
  ].join("\n\n")
  return markdownResponse(`${header}\n\n---\n\n${pages.join("\n---\n\n")}`, "text/plain")
}
