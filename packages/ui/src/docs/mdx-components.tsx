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

/**
 * Elements MDX produces that need Glow styling on top of the prose theme.
 * Mostly this is `pre`: the Shiki output needs the `CodeBlock` chrome around
 * it, with the filename and copy button read off the meta string.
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
