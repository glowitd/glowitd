import { glowMdxComponents } from "@glowitd/ui"
import defaultComponents from "fumadocs-ui/mdx"
import type { MDXComponents } from "mdx/types"

import { DemoShot } from "@/components/demo-shot"
import { DocsPreview } from "@/components/docs-preview"
import { TokenSwatches } from "@/components/token-swatches"
import { TypeSpecimen } from "@/components/type-specimen"

/**
 * The components every `.mdx` file can use without importing anything.
 * Glow's map goes last so it wins wherever both define a name; the site's own
 * helpers (swatches, type specimens, demo screenshots) go after it.
 */
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultComponents,
    ...glowMdxComponents,
    DocsPreview,
    TokenSwatches,
    TypeSpecimen,
    DemoShot,
    ...components,
  }
}
