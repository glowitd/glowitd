/**
 * Storybook stand-in for `next/link`, aliased in `main.ts`: a plain anchor that
 * updates the mocked pathname instead of leaving the story.
 */
import * as React from "react"

import { setMockPathname } from "./navigation"

type LinkProps = Omit<React.ComponentProps<"a">, "href"> & {
  href: string | { pathname?: string }
  prefetch?: boolean
  replace?: boolean
  scroll?: boolean
}

export default function Link({
  href,
  prefetch: _prefetch,
  replace: _replace,
  scroll: _scroll,
  onClick,
  ...props
}: LinkProps) {
  const url = typeof href === "string" ? href : (href.pathname ?? "/")
  return (
    <a
      href={url}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || /^[a-z]+:/i.test(url) || url.startsWith("#")) return
        event.preventDefault()
        setMockPathname(url)
      }}
      {...props}
    />
  )
}
