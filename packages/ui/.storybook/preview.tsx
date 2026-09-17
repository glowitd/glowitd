import * as React from "react"
import type { Decorator, Preview } from "@storybook/react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import isChromatic from "chromatic/isChromatic"

import "./preview.css"
import { themeModes } from "./modes"
import { cn } from "../src/lib/utils"
import { TooltipProvider } from "../src/components/tooltip"
import { Toaster } from "../src/components/sonner"

/**
 * Entrance animations start at `opacity: 0` and reveal when they scroll into
 * view. In a Chromatic snapshot that is two problems at once: the capture can
 * land mid-animation, and anything below the fold never enters the viewport at
 * all, so it stays invisible forever.
 *
 * Forcing them visible is the same rule `GlowProvider` ships in its `<noscript>`
 * block, for the same reason. Chromatic pauses CSS animations on its own, so
 * the marquee and the spinners are already deterministic.
 */
if (isChromatic() && typeof document !== "undefined") {
  const style = document.createElement("style")
  style.textContent =
    '[data-slot="reveal"],[data-slot="stagger"],[data-slot="stagger-item"]' +
    "{opacity:1!important;transform:none!important}"
  document.head.append(style)
}

function Frame({
  theme,
  label,
  children,
}: {
  theme: "light" | "dark"
  label?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("min-w-0 flex-1", theme === "dark" && "dark")}>
      <div className="bg-background text-foreground h-full p-6">
        {label ? (
          <p className="eyebrow text-muted-foreground mb-4 select-none">{label}</p>
        ) : null}
        {children}
      </div>
    </div>
  )
}

const withGlowTheme: Decorator = (Story, context) => {
  const theme = (context.globals.theme ?? "light") as "light" | "dark" | "split"

  if (theme === "split") {
    return (
      <TooltipProvider delayDuration={200}>
        <div className="border-border flex min-h-[12rem] divide-x divide-[var(--glow-neutral-300)]">
          <Frame theme="light" label="Light">
            <Story />
          </Frame>
          <Frame theme="dark" label="Dark">
            <Story />
          </Frame>
        </div>
      </TooltipProvider>
    )
  }

  return (
    <NextThemesProvider attribute="class" forcedTheme={theme} enableSystem={false}>
      <TooltipProvider delayDuration={200}>
        <Frame theme={theme}>
          <Story />
        </Frame>
        <Toaster position="bottom-right" richColors closeButton theme={theme} />
      </TooltipProvider>
    </NextThemesProvider>
  )
}

const preview: Preview = {
  decorators: [withGlowTheme],
  globalTypes: {
    theme: {
      description: "Glow theme",
      defaultValue: "light",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", icon: "sun", title: "Light" },
          { value: "dark", icon: "moon", title: "Dark" },
          { value: "split", icon: "sidebyside", title: "Side by side" },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    layout: "fullscreen",
    controls: { expanded: true, matchers: { color: /(background|color)$/i, date: /Date$/i } },
    options: {
      storySort: {
        order: [
          "Foundations",
          ["Introduction", "Colour", "Typography", "Tokens"],
          "Components",
          "Patterns",
        ],
      },
    },
    a11y: { test: "todo" },
    chromatic: {
      // Every story is captured in both themes. See .storybook/modes.ts for the
      // snapshot maths and how to reduce it.
      modes: themeModes,
      // Give lazy content and font swaps a moment to settle before capture.
      delay: 150,
    },
  },
}

export default preview
