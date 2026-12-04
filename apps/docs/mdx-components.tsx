import { glowMdxComponents } from "@glowitd/ui"
import defaultComponents from "fumadocs-ui/mdx"
import type { MDXComponents } from "mdx/types"

import { DemoShot } from "@/components/demo-shot"
import { DocsPreview } from "@/components/docs-preview"
import {
  RegistryCommand,
  RegistryCount,
  RegistryIndexLink,
  RegistryItems,
} from "@/components/registry"
import { TokenSwatches } from "@/components/token-swatches"
import { TypeSpecimen } from "@/components/type-specimen"

/**
 * The components every `.mdx` file can use without importing anything.
 * Glow's map goes after Fumadocs' so it wins wherever both define a name; the
 * site's own helpers (swatches, type specimens, demo screenshots, and the
 * registry components, which know the registry host) go after that.
 */
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultComponents,
    ...glowMdxComponents,
    DocsPreview,
    TokenSwatches,
    TypeSpecimen,
    DemoShot,
    RegistryCommand,
    RegistryCount,
    RegistryIndexLink,
    RegistryItems,
    ...components,
  }
}
