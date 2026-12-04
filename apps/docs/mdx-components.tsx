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
 * site's own components (registry commands that know the registry host,
 * previews, swatches, type specimens, demo screenshots) go after that.
 */
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultComponents,
    ...glowMdxComponents,
    RegistryCommand,
    RegistryCount,
    RegistryIndexLink,
    RegistryItems,
    DocsPreview,
    TokenSwatches,
    TypeSpecimen,
    DemoShot,
    ...components,
  }
}
