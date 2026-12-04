import { glowMdxComponents } from "@glowitd/ui"
import defaultComponents from "fumadocs-ui/mdx"
import type { MDXComponents } from "mdx/types"

import {
  RegistryCommand,
  RegistryCount,
  RegistryIndexLink,
  RegistryItems,
} from "@/components/registry"

/**
 * The components every `.mdx` file can use without importing anything.
 * Glow's map goes after Fumadocs' so it wins wherever both define a name; the
 * site's own registry components (which know the registry host) go after that.
 */
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultComponents,
    ...glowMdxComponents,
    RegistryCommand,
    RegistryCount,
    RegistryIndexLink,
    RegistryItems,
    ...components,
  }
}
