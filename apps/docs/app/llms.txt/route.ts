import type * as PageTree from "fumadocs-core/page-tree"

import { absolute, markdownResponse, markdownUrl } from "@/lib/markdown"
import { site } from "@/lib/site"
import { getPosts, source } from "@/lib/source"

/**
 * The site index for agents, following the llms.txt convention
 * (https://llmstxt.org): a title, a one-line summary, then sections of links.
 * Every link points at Markdown, not HTML.
 */
export const dynamic = "force-static"

function link(title: string, url: string, description?: string) {
  return `- [${title}](${absolute(url)})${description ? `: ${description}` : ""}`
}

/** The docs sidebar, in sidebar order, with each separator as a section. */
function docsSections() {
  const sections: { title: string; lines: string[] }[] = [{ title: "Docs", lines: [] }]

  const visit = (nodes: PageTree.Node[]) => {
    for (const node of nodes) {
      if (node.type === "separator") {
        sections.push({ title: `Docs: ${String(node.name ?? "")}`, lines: [] })
      } else if (node.type === "folder") {
        if (node.index) visit([node.index])
        visit(node.children)
      } else {
        const page = source.getNodePage(node)
        if (page) {
          sections
            .at(-1)!
            .lines.push(link(page.data.title, markdownUrl(page.url), page.data.description))
        }
      }
    }
  }
  visit(source.pageTree.children)

  return sections
    .filter((section) => section.lines.length > 0)
    .map((section) => `## ${section.title}\n\n${section.lines.join("\n")}`)
}

export function GET() {
  const posts = getPosts().map((post) =>
    link(post.data.title, markdownUrl(post.url), post.data.description)
  )

  const body = [
    `# ${site.name}`,
    `> ${site.description} Package: \`${site.package}\` ${site.version}.`,
    [
      "Every page below is Markdown. Append `.mdx` to any docs URL, or request it with",
      "`Accept: text/markdown`, to get the same. Read AGENTS.md first: it is the contract",
      "an app must follow, and it ships inside the npm package at",
      `\`node_modules/${site.package}/AGENTS.md\`.`,
    ].join("\n"),
    [
      "## The contract",
      "",
      link("AGENTS.md", "/AGENTS.md", "The five rules, app setup, recipes, and the marketing, auth and docs layers. Read this before writing UI with Glow"),
      link("COMPONENTS.md", "/COMPONENTS.md", "Every exported component, hook and helper, generated from the source"),
    ].join("\n"),
    ...docsSections(),
    [
      "## Registry",
      "",
      link("Registry index", "/r/index.json", "The shadcn registry: every item, installable with `npx shadcn@latest add <url>`"),
      link("glow", "/r/glow.json", "The whole system as one registry item"),
      link("glow-theme", "/r/glow-theme.json", "The tokens alone"),
    ].join("\n"),
    ["## Blog", "", ...posts].join("\n"),
    [
      "## Changelog",
      "",
      link("Changelog", "/changelog.mdx", "Every release, newest first"),
    ].join("\n"),
    [
      "## Optional",
      "",
      link("llms-full.txt", "/llms-full.txt", "Every docs page in one file"),
      link("Source on GitHub", site.github),
      link("Package on npm", site.npm),
    ].join("\n"),
  ]

  return markdownResponse(`${body.join("\n\n")}\n`, "text/plain")
}
