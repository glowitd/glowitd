"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SmartphoneIcon, SunIcon, TabletIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/tabs"
import { ToggleGroup, ToggleGroupItem } from "../components/toggle-group"

export type ComponentPreviewProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The live component. Rendered in the preview pane. */
  children: React.ReactNode
  /** The source, already highlighted by Shiki, or plain text. */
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

const WIDTHS = {
  mobile: "max-w-[375px]",
  tablet: "max-w-[768px]",
  desktop: "max-w-none",
} as const

/**
 * A live component next to its source.
 *
 * ```mdx
 * <ComponentPreview code={<Highlighted />}>
 *   <Button>Book a collection</Button>
 * </ComponentPreview>
 * ```
 *
 * The theme toggle switches **only the preview**, by putting the literal `dark`
 * class on the pane — the same mechanism `tone="inverted"` uses. That lets a
 * reader check both themes without flipping the whole docs site, and it is why
 * components must never reach past their own tokens.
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
  const [dark, setDark] = React.useState(false)
  const [width, setWidth] = React.useState<keyof typeof WIDTHS>("desktop")

  return (
    <div
      data-slot="component-preview"
      className={cn("border-border my-6 overflow-hidden rounded-lg border", className)}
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
                onClick={() => setDark((value) => !value)}
                aria-pressed={dark}
                aria-label={dark ? "Preview in light mode" : "Preview in dark mode"}
              >
                {dark ? <MoonIcon /> : <SunIcon />}
              </Button>
            ) : null}
          </div>
        </div>

        <TabsContent value="preview" className="mt-0">
          {/* The `dark` class re-points every token below it, so the preview
              flips independently of the page. */}
          <div className={cn(dark && "dark")}>
            <div
              className={cn(
                "bg-background flex w-full p-8 transition-[max-width]",
                height,
                center && "items-center justify-center"
              )}
            >
              <div className={cn("w-full", WIDTHS[width], width !== "desktop" && "mx-auto")}>
                {children}
              </div>
            </div>
          </div>
        </TabsContent>

        {code ? (
          <TabsContent value="code" className="mt-0">
            <div className="bg-surface-sunken overflow-x-auto text-[13px] [&_pre]:!bg-transparent [&_pre]:m-0 [&_pre]:p-4">
              {code}
            </div>
          </TabsContent>
        ) : null}
      </Tabs>
    </div>
  )
}

export { ComponentPreview }
