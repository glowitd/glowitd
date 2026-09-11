import * as React from "react"

import { cn } from "../lib/utils"

export type ProseProps = React.ComponentProps<"div"> & {
  /** Typography's size scale. Default "base"; "lg" suits a blog post. */
  size?: "sm" | "base" | "lg"
  /** Remove the max-width so the content fills its container. */
  full?: boolean
}

/**
 * Long-form content — MDX output, a blog post, release notes.
 *
 * Requires `@glowitd/ui/prose.css` to be imported once in the app; that file adds
 * the Tailwind Typography plugin and themes it with Glow tokens, so light and
 * dark are handled without `prose-invert`.
 *
 * ```tsx
 * <Prose size="lg">
 *   <MDXContent components={glowMdxComponents} />
 * </Prose>
 * ```
 *
 * Glow components rendered inside keep their own styling — the theme file opts
 * them out of Typography's rules.
 */
function Prose({ className, size = "base", full = false, ...props }: ProseProps) {
  return (
    <div
      data-slot="prose"
      className={cn(
        "prose prose-glow",
        size === "sm" && "prose-sm",
        size === "lg" && "prose-lg",
        full && "max-w-none",
        className
      )}
      {...props}
    />
  )
}

export { Prose }
