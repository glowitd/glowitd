import type { ReactNode } from "react"
import type { MDXComponents } from "mdx/types"
import { asMarkdown, md } from "fumadocs-core/server"

import { site } from "@/lib/site"

/**
 * The Markdown form of every docs page, for agents.
 *
 * `source.config.ts` compiles each MDX file twice: once to React for the site,
 * once to Markdown with its JSX elements left as component calls. This file is
 * the component map for that second pass. Each entry renders the component's
 * *content* as Markdown, so a props table stays a table, an install command
 * lists all four package managers and a callout keeps its warning.
 *
 * A component missing from this map is not dropped: Fumadocs writes it back out
 * as JSX. If you add a component to the MDX content, add its Markdown form here.
 */

type Children = { children?: ReactNode }

/** GFM table cell: one line, pipes escaped. */
async function cell(value: ReactNode) {
  if (value === undefined || value === null || value === "") return ""
  const text = (await md`${value}`).trim()
  return text.replace(/\r?\n+/g, " ").replace(/\|/g, "\\|")
}

/** A GFM table. */
async function table(head: string[], rows: ReactNode[][]) {
  const body = await Promise.all(
    rows.map(async (row) => `| ${(await Promise.all(row.map(cell))).join(" | ")} |`)
  )
  return [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...body].join(
    "\n"
  )
}

/** Inline code that survives a backtick in its content. */
function code(text: string) {
  return text.includes("`") ? `\`\` ${text} \`\`` : `\`${text}\``
}

// ---------------------------------------------------------------------------
// Prose furniture
// ---------------------------------------------------------------------------

const CALLOUT_LABEL = {
  note: "Note",
  info: "Info",
  tip: "Tip",
  warning: "Warning",
  danger: "Danger",
} as const

/** A blockquote led by its severity, so "Danger" still reads as danger. */
async function Callout({
  type = "note",
  title,
  children,
}: Children & { type?: keyof typeof CALLOUT_LABEL; title?: ReactNode }) {
  asMarkdown()
  const label = CALLOUT_LABEL[type] ?? "Note"
  const heading = title ? `${label}: ${(await md`${title}`).trim()}` : label
  return md.linePrefix("> ")`
    **${heading}**

    ${children}
  `
}

/** Mirrors `COMMANDS` in `packages/ui/src/docs/install-command.tsx`. */
const INSTALL = {
  pnpm: { add: "pnpm add", run: "pnpm", exec: "pnpm dlx" },
  npm: { add: "npm install", run: "npm run", exec: "npx" },
  yarn: { add: "yarn add", run: "yarn", exec: "yarn dlx" },
  bun: { add: "bun add", run: "bun run", exec: "bunx" },
} as const

type PackageManager = keyof typeof INSTALL

/** Every package manager's variant, in one fenced block. */
function InstallCommand({
  packages,
  type = "add",
  flags,
  managers = ["pnpm", "npm", "yarn", "bun"],
}: {
  packages: string
  type?: "add" | "run" | "exec"
  flags?: string
  managers?: PackageManager[]
}) {
  asMarkdown()
  const lines = managers.map((manager) =>
    [INSTALL[manager][type], packages, flags].filter(Boolean).join(" ")
  )
  return `\n\`\`\`bash\n${lines.map((line, i) => `# ${managers[i]}\n${line}`).join("\n\n")}\n\`\`\`\n\n`
}

/** `Steps` numbers its `h3`s with a CSS counter; here the number goes in the text. */
async function Steps({ children }: Children) {
  asMarkdown()
  let step = 0
  const body = await md`${children}`
  return `\n${body.replace(/^### /gm, () => `### ${++step}. `)}\n\n`
}

function Step({ title, children }: Children & { title?: ReactNode }) {
  asMarkdown()
  return title ? md`\n### ${title}\n\n${children}\n\n` : md`${children}`
}

/** A file tree becomes a nested list; folders end in a slash. */
async function FileTree({ children }: Children) {
  asMarkdown()
  return `\n${withoutBlankLines(await md`${children}`)}\n\n`
}

/** MDX keeps the newlines between JSX children; a tight list has none. */
function withoutBlankLines(text: string) {
  return text
    .split("\n")
    .filter((line) => line.trim())
    .join("\n")
}

async function Folder({ name, children }: Children & { name: ReactNode }) {
  asMarkdown()
  const label = code(`${(await md`${name}`).trim()}/`)
  const nested = withoutBlankLines(await md`${children}`)
  if (!nested) return `- ${label}\n`
  return `- ${label}\n${nested.replace(/^/gm, "  ")}\n`
}

async function File({ name, note }: { name: ReactNode; note?: ReactNode }) {
  asMarkdown()
  const label = code((await md`${name}`).trim())
  const comment = note ? ` — ${(await md`${note}`).trim()}` : ""
  return `- ${label}${comment}\n`
}

/** Link cards become a link list. */
async function DocCards({ children }: Children) {
  asMarkdown()
  return `\n${withoutBlankLines(await md`${children}`)}\n\n`
}

async function DocCard({
  href,
  title,
  description,
}: {
  href?: string
  title: ReactNode
  description?: ReactNode
}) {
  asMarkdown()
  const text = (await md`${title}`).trim()
  const link = href ? `[${text}](${absolute(href)})` : text
  return `- ${link}${description ? `: ${(await md`${description}`).trim()}` : ""}\n`
}

// ---------------------------------------------------------------------------
// API reference
// ---------------------------------------------------------------------------

type PropDefinition = {
  name: string
  type: string
  defaultValue?: string
  required?: boolean
  description?: ReactNode
  deprecated?: ReactNode
}

async function PropsTable({ title, props }: { title?: ReactNode; props: PropDefinition[] }) {
  asMarkdown()
  const heading = title ? `**${(await md`${title}`).trim()}** props\n\n` : ""
  const rows = await table(
    ["Prop", "Type", "Default", "Description"],
    props.map((prop) => [
      code(prop.name) + (prop.required ? " (required)" : ""),
      code(prop.type),
      prop.defaultValue ? code(prop.defaultValue) : "",
      prop.deprecated ? md`Deprecated: ${prop.deprecated}. ${prop.description}` : prop.description,
    ])
  )
  return `\n${heading}${rows}\n\n`
}

function Endpoint({
  method,
  path,
  summary,
  auth,
  deprecated,
  children,
}: Children & {
  method: string
  path: string
  summary?: ReactNode
  auth?: ReactNode
  deprecated?: boolean
}) {
  asMarkdown()
  return md`
    **${method}** ${code(path)}${deprecated ? " (deprecated)" : ""}

    ${summary ?? ""}

    ${auth ? md`Auth: ${auth}` : ""}

    ${children}
  `
}

type ParamDefinition = {
  name: string
  type: string
  required?: boolean
  description?: ReactNode
  example?: string
}

async function ParamTable({ title, params }: { title?: ReactNode; params: ParamDefinition[] }) {
  asMarkdown()
  const heading = title ? `**${(await md`${title}`).trim()}**\n\n` : ""
  const rows = await table(
    ["Name", "Type", "Required", "Description"],
    params.map((param) => [
      code(param.name),
      code(param.type),
      param.required ? "yes" : "no",
      param.example ? md`${param.description} Example: ${code(param.example)}` : param.description,
    ])
  )
  return `\n${heading}${rows}\n\n`
}

async function ResponseTable({
  title = "Responses",
  responses,
}: {
  title?: ReactNode
  responses: { status: number; description: ReactNode }[]
}) {
  asMarkdown()
  const rows = await table(
    ["Status", "Description"],
    responses.map((response) => [String(response.status), response.description])
  )
  return `\n**${(await md`${title}`).trim()}**\n\n${rows}\n\n`
}

// ---------------------------------------------------------------------------
// Release notes
// ---------------------------------------------------------------------------

const RELEASE_SECTION = {
  added: "Added",
  changed: "Changed",
  fixed: "Fixed",
  removed: "Removed",
  deprecated: "Deprecated",
  security: "Security",
} as const

function ReleaseSection({
  type,
  title,
  children,
}: Children & { type: keyof typeof RELEASE_SECTION; title?: ReactNode }) {
  asMarkdown()
  return md`\n### ${title ?? RELEASE_SECTION[type]}\n\n${children}\n\n`
}

function Badge({ children }: Children) {
  asMarkdown()
  return md`**${children}**`
}

/** The map passed to `getText("processed", { components })`. */
export const markdownComponents: MDXComponents = {
  Callout,
  InstallCommand,
  Steps,
  Step,
  FileTree,
  Folder,
  File,
  DocCards,
  DocCard,
  PropsTable,
  Endpoint,
  ParamTable,
  ResponseTable,
  ReleaseSection,
  Badge,
}

// ---------------------------------------------------------------------------
// Pages and responses
// ---------------------------------------------------------------------------

/** Site-relative links become absolute, so a copied page still links home. */
export function absolute(href: string) {
  return href.startsWith("/") ? `${site.url}${href}` : href
}

type MarkdownPage = {
  url: string
  data: {
    title: string
    description?: string
    getText: (
      type: "processed",
      options: { components: MDXComponents }
    ) => Promise<string>
  }
}

/** The body of a page as Markdown, with no title. */
export function pageBody(page: MarkdownPage) {
  return page.data.getText("processed", { components: markdownComponents })
}

/** A whole page as a standalone Markdown document. */
export async function pageMarkdown(page: MarkdownPage) {
  const description = page.data.description ? `\n\n> ${page.data.description}` : ""
  return `# ${page.data.title}\n\nSource: ${absolute(page.url)}${description}\n\n${await pageBody(page)}\n`
}

/** The Markdown URL of a page: `/docs/install` → `/docs/install.mdx`. */
export function markdownUrl(url: string) {
  return `${url.replace(/\/$/, "")}.mdx`
}

export function markdownResponse(body: string, contentType = "text/markdown") {
  return new Response(body, {
    headers: {
      "Content-Type": `${contentType}; charset=utf-8`,
      // The same URL serves HTML or Markdown depending on `Accept`.
      Vary: "Accept",
    },
  })
}
