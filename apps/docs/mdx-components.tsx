import { glowMdxComponents } from "@glowitd/ui"
import defaultComponents from "fumadocs-ui/mdx"
import type { MDXComponents } from "mdx/types"

/**
 * The components every `.mdx` file can use without importing anything.
 * Glow's map goes last so it wins wherever both define a name.
 */
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultComponents,
    ...glowMdxComponents,
    ...components,
  }
}
