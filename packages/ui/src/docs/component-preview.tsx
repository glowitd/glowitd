"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SmartphoneIcon, SunIcon, SunMoonIcon, TabletIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/tabs"
import { ToggleGroup, ToggleGroupItem } from "../components/toggle-group"

export type ComponentPreviewProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The live component. Rendered in the preview pane. */
  children: React.ReactNode
  /**
   * The source: a `CodeBlock`, Shiki output, or plain text. It is rendered on
   * the server with the preview, so it is in the page's HTML even while the
   * Code tab is closed.
   */
  code?: React.ReactNode
  /** Height of the preview pane. A Tailwind class, e.g. "min-h-96". */
  height?: string
  /** Offer a light / dark toggle scoped to the preview. Default true. */
  themeToggle?: boolean
  /** Offer mobile / tablet / desktop widths. Default false. */
  viewports?: boolean
  /** Open on the code tab instead of the preview. */
  defaultTab?: "preview" | "code"
  /** Centre the child rather than letting it fill the pane. Default true. */
  center?: boolean
}

type Theme = "light" | "dark"

const WIDTHS = {
  mobile: "max-w-[375px]",
  tablet: "max-w-[768px]",
  desktop: "max-w-none",
} as const

/** The theme in force at `el`: the nearest `.light` or `.dark` scope above it. */
function themeAt(el: Element | null): Theme {
  return el?.closest(".dark, .light")?.classList.contains("dark") ? "dark" : "light"
}

/**
 * A live component next to its source.
 *
 * ```mdx
 * <ComponentPreview code={<Highlighted />}>
 *   <Button>Book a collection</Button>
 * </ComponentPreview>
 * ```
 *
 * The preview starts in the page's theme. The toggle switches **only the
 * preview**, by putting the literal `dark` or `light` class on the pane — the
 * same mechanism `tone="inverted"` uses. That lets a reader check both themes
 * without flipping the whole docs site, and it is why components must never
 * reach past their own tokens.
 *
 * The preview is `not-prose`, so a component inside a `.prose` page renders as
 * it would in an app, not with the article's heading and list styles.
 */
function ComponentPreview({
  className,
  children,
  code,
  height = "min-h-64",
  themeToggle = true,
  viewports = false,
  defaultTab = "preview",
  center = true,
  ...props
}: ComponentPreviewProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  // The page's theme, read after mount. `null` on the server and during
  // hydration, so the markup cannot disagree with what the server sent.
  const [pageTheme, setPageTheme] = React.useState<Theme | null>(null)
  // The reader's choice for this preview. `null` follows the page.
  const [override, setOverride] = React.useState<Theme | null>(null)
  const [width, setWidth] = React.useState<keyof typeof WIDTHS>("desktop")

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const read = () => {
      setPageTheme(themeAt(root.parentElement))
      // A change of page theme hands the preview back to the page.
      setOverride(null)
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])

  const theme = override ?? pageTheme
  const next: Theme = theme === "dark" ? "light" : "dark"

  return (
    <div
      ref={rootRef}
      data-slot="component-preview"
      className={cn("not-prose border-border my-6 overflow-hidden rounded-lg border", className)}
      {...props}
    >
      <Tabs defaultValue={defaultTab}>
        <div className="border-border bg-surface-raised flex items-center justify-between gap-2 border-b px-2 py-1.5">
          <TabsList className="h-8 bg-transparent p-0">
            <TabsTrigger value="preview" className="h-7 text-xs">
              Preview
            </TabsTrigger>
            {code ? (
              <TabsTrigger value="code" className="h-7 text-xs">
                Code
              </TabsTrigger>
            ) : null}
          </TabsList>

          <div className="flex items-center gap-1">
            {viewports ? (
              <ToggleGroup
                type="single"
                value={width}
                onValueChange={(value) => value && setWidth(value as keyof typeof WIDTHS)}
                size="sm"
                className="hidden sm:flex"
              >
                <ToggleGroupItem value="mobile" aria-label="Mobile width">
                  <SmartphoneIcon className="size-3.5" />
                </ToggleGroupItem>
                <ToggleGroupItem value="tablet" aria-label="Tablet width">
                  <TabletIcon className="size-3.5" />
                </ToggleGroupItem>
                <ToggleGroupItem value="desktop" aria-label="Full width">
                  <MonitorIcon className="size-3.5" />
                </ToggleGroupItem>
              </ToggleGroup>
            ) : null}

            {themeToggle ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setOverride(next)}
                aria-label={theme ? `Preview in ${next} mode` : "Switch the preview's theme"}
                title={theme ? `Preview in ${next} mode` : undefined}
              >
                {theme === "dark" ? <MoonIcon /> : theme === "light" ? <SunIcon /> : <SunMoonIcon />}
              </Button>
            ) : null}
          </div>
        </div>

        <TabsContent value="preview" className="mt-0">
          {/* A `dark` or `light` class re-points every token below it, so the
              preview flips independently of the page. With no override there
              is no class, and the preview inherits the page's theme. */}
          <div className={cn(override)}>
            <div
              className={cn(
                "bg-background text-foreground flex w-full overflow-x-auto p-4 transition-[max-width] sm:p-8",
                height,
                center && "items-center justify-center"
              )}
            >
              <div className={cn("w-full min-w-0", WIDTHS[width], width !== "desktop" && "mx-auto")}>
                {children}
              </div>
            </div>
          </div>
        </TabsContent>

        {code ? (
          // Mounted while hidden, so the source is server-rendered with the
          // preview: readable without JavaScript, and by anything that reads
          // the HTML rather than running it.
          <TabsContent value="code" forceMount className="mt-0 data-[state=inactive]:hidden">
            <div
              className={cn(
                "bg-surface-sunken overflow-x-auto text-[13px] [&_pre]:!bg-transparent [&_pre]:m-0 [&_pre]:p-4",
                // A CodeBlock passed as `code` keeps its filename bar and copy
                // button, but this pane is already its frame.
                "[&_[data-slot=code-block]]:my-0 [&_[data-slot=code-block]]:rounded-none [&_[data-slot=code-block]]:border-0"
              )}
            >
              {code}
            </div>
          </TabsContent>
        ) : null}
      </Tabs>
    </div>
  )
}

export { ComponentPreview }
