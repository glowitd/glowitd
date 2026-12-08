import * as React from "react"

import { cn } from "../lib/utils"
import { Callout } from "./callout"
import { CodeBlock } from "./code-block"
import { ComponentPreview } from "./component-preview"
import { DocCard, DocCards } from "./doc-cards"
import { Endpoint, ParamTable, ResponseTable } from "./endpoint"
import { File, FileTree, Folder } from "./file-tree"
import { InstallCommand } from "./install-command"
import { PropsTable } from "./props-table"
import { Step, Steps } from "./steps"
import { Changelog, Release, ReleaseSection } from "./changelog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/tabs"
import { Badge } from "../components/badge"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/accordion"

type WithChildren = { children?: React.ReactNode }

/** The plain text of a React node, such as a table cell holding `code`. */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (React.isValidElement<WithChildren>(node)) return textOf(node.props.children)
  return ""
}

/** "Table: Prop, Type, Default", read from the first row's header cells. */
function tableName(children: React.ReactNode): string {
  const headers: string[] = []
  const visit = (node: React.ReactNode) =>
    React.Children.forEach(node, (child) => {
      if (headers.length || !React.isValidElement<WithChildren>(child)) return
      if (child.type !== "tr") return visit(child.props.children)
      React.Children.forEach(child.props.children, (cell) => {
        if (React.isValidElement<WithChildren>(cell) && cell.type === "th") {
          const text = textOf(cell.props.children).trim()
          if (text) headers.push(text)
        }
      })
    })
  visit(children)
  return headers.length ? `Table: ${headers.join(", ")}` : "Table"
}

/**
 * Elements MDX produces that need Glow styling on top of the prose theme.
 * Mostly this is `pre`: the Shiki output needs the `CodeBlock` chrome around
 * it, with the filename and copy button read off the meta string. `table`
 * gets a scrolling wrapper a keyboard can focus.
 */
const elements = {
  pre: ({
    children,
    title,
    // Props Fumadocs' rehype-code puts on the <pre> for its own CodeBlock.
    // They are not DOM attributes, so take them off before spreading: `icon`
    // is a language icon as an SVG string, `tab` belongs to code-block tabs,
    // and `allowCopy="false"` is the `noCopy` meta.
    icon: _icon,
    tab: _tab,
    allowCopy,
    ...props
  }: React.ComponentProps<"pre"> & {
    title?: string
    icon?: unknown
    tab?: unknown
    allowCopy?: string | boolean
  }) => {
    // rehype-code puts the language on the inner <code> and the `title="…"`
    // meta on the <pre>. Both are optional.
    const child = React.isValidElement(children)
      ? (children as React.ReactElement<{ className?: string; children?: React.ReactNode }>)
      : null
    const lang = child?.props.className?.match(/language-(\w+)/)?.[1]

    return (
      <CodeBlock
        filename={title}
        lang={lang}
        terminal={lang === "bash" || lang === "sh"}
        noCopy={allowCopy === false || allowCopy === "false"}
      >
        <pre {...props}>{children}</pre>
      </CodeBlock>
    )
  },

  // A wide table scrolls sideways inside its wrapper. A keyboard can only
  // scroll a region it can focus, so the wrapper takes `tabIndex={0}`, a focus
  // ring, and a name read from the header row. It is a `group`, not a
  // `region`: a region is a landmark, and two tables with the same headers
  // would then be two landmarks with the same name.
  table: ({ children, ...props }: React.ComponentProps<"table">) => (
    <div
      role="group"
      tabIndex={0}
      aria-label={tableName(children)}
      className="focus-visible:ring-ring relative my-6 overflow-auto rounded-sm outline-none focus-visible:ring-2 [&>table]:my-0"
    >
      <table {...props}>{children}</table>
    </div>
  ),

  // Headings get a scroll margin so an in-page anchor does not land under a
  // sticky header. rehype-slug supplies the ids.
  h2: ({ className, ...props }: React.ComponentProps<"h2">) => (
    <h2 className={cn("scroll-mt-24", className)} {...props} />
  ),
  h3: ({ className, ...props }: React.ComponentProps<"h3">) => (
    <h3 className={cn("scroll-mt-24", className)} {...props} />
  ),
  h4: ({ className, ...props }: React.ComponentProps<"h4">) => (
    <h4 className={cn("scroll-mt-24", className)} {...props} />
  ),
}

/**
 * The Glow component map for MDX.
 *
 * ```tsx
 * // mdx-components.tsx
 * import { glowMdxComponents } from "@glowitd/ui"
 * import defaultComponents from "fumadocs-ui/mdx"
 *
 * export function getMDXComponents(components?: MDXComponents): MDXComponents {
 *   return { ...defaultComponents, ...glowMdxComponents, ...components }
 * }
 * ```
 *
 * Every entry is usable in `.mdx` with no import, which is the point — authors
 * write `<Callout type="warning">`, not an import block at the top of each file.
 *
 * Spread it *after* Fumadocs' defaults so Glow wins where both define a name.
 */
export const glowMdxComponents = {
  ...elements,

  // Prose furniture
  Callout,
  CodeBlock,
  InstallCommand,
  Steps,
  Step,
  FileTree,
  Folder,
  File,
  DocCards,
  DocCard,
  Badge,

  // Interactive
  ComponentPreview,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,

  // API reference
  PropsTable,
  Endpoint,
  ParamTable,
  ResponseTable,

  // Release notes
  Changelog,
  Release,
  ReleaseSection,
}

export type GlowMdxComponents = typeof glowMdxComponents
