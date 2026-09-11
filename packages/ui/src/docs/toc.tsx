"use client"

import * as React from "react"

import { cn } from "../lib/utils"

export type TocItem = {
  /** The heading's `id`, without the `#`. */
  id: string
  title: React.ReactNode
  /** 2 for h2, 3 for h3, and so on. Anything past 4 is not indented further. */
  depth: number
}

export type TableOfContentsProps = React.ComponentProps<"nav"> & {
  items: TocItem[]
  /** Heading above the list. Pass null to omit. */
  label?: React.ReactNode
  /**
   * Where the "read" line sits relative to the viewport top, in pixels. Match
   * your sticky header's height so the active item changes when the heading
   * reaches the header, not when it reaches the very top. Default 96.
   */
  offset?: number
}

/**
 * "On this page", with scroll-spy.
 *
 * ```tsx
 * <TableOfContents items={toc} />   // Fumadocs' page.data.toc maps straight on
 * ```
 *
 * Uses `IntersectionObserver` against a line near the top of the viewport, so
 * the highlight tracks what you are *reading* rather than whatever happens to
 * be on screen. Falls back to the first item before any heading has scrolled
 * past, and honours reduced motion by not smooth-scrolling.
 */
function TableOfContents({
  className,
  items,
  label = "On this page",
  offset = 96,
  ...props
}: TableOfContentsProps) {
  const [activeId, setActiveId] = React.useState<string | null>(items[0]?.id ?? null)

  React.useEffect(() => {
    if (items.length === 0) return

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null)

    if (headings.length === 0) return

    // The observer fires on crossings; we recompute from scratch each time so
    // the answer is right regardless of scroll direction or how many fired.
    function update() {
      let current = headings[0]
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= offset + 1) current = heading
        else break
      }
      setActiveId(current.id)
    }

    const observer = new IntersectionObserver(update, {
      rootMargin: `-${offset}px 0px 0px 0px`,
      threshold: [0, 1],
    })
    for (const heading of headings) observer.observe(heading)

    // Scroll can move the reading line without crossing an observer boundary,
    // e.g. inside a long final section.
    window.addEventListener("scroll", update, { passive: true })
    update()

    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", update)
    }
  }, [items, offset])

  if (items.length === 0) return null

  return (
    <nav
      data-slot="toc"
      aria-label={typeof label === "string" ? label : "On this page"}
      className={cn("flex flex-col gap-3 text-sm", className)}
      {...props}
    >
      {label ? <p className="eyebrow text-muted-foreground">{label}</p> : null}
      <ul className="border-border m-0 flex list-none flex-col border-l p-0">
        {items.map((item) => {
          const active = item.id === activeId
          return (
            <li key={item.id} className="m-0">
              <a
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={cn(
                  "-ml-px block border-l py-1.5 no-underline transition-colors",
                  active
                    ? "border-primary text-brand font-medium"
                    : "text-muted-foreground hover:text-foreground border-transparent",
                  item.depth <= 2 && "pl-4",
                  item.depth === 3 && "pl-8",
                  item.depth >= 4 && "pl-12"
                )}
              >
                {item.title}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { TableOfContents }
