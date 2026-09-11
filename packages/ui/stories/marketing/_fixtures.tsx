import * as React from "react"

/**
 * Shared sample content for the marketing stories. Kept out of the library so
 * none of it ships — these are story fixtures, not components.
 */

/** A stand-in customer logo: a wordmark in the deck's mono face. */
export function FakeLogo({ name }: { name: string }) {
  return (
    <span className="font-mono text-base font-semibold tracking-tight whitespace-nowrap">
      {name}
    </span>
  )
}

export const CARRIERS = ["DPD", "Evri", "Royal Mail", "Amazon", "UPS", "DHL", "Yodel", "FedEx"]

export const LOGOS = CARRIERS.map((name) => <FakeLogo key={name} name={name} />)

/** A placeholder screenshot: the grid backdrop with a lime bloom over it. */
export function FakeShot({
  label = "Shipments",
  ratio = "16/10",
}: {
  label?: string
  ratio?: string
}) {
  return (
    <div
      className="bg-surface-sunken relative w-full overflow-hidden"
      style={{ aspectRatio: ratio }}
      role="img"
      aria-label={`Screenshot of the ${label} screen`}
    >
      <div className="backdrop-grid absolute inset-0 opacity-50" />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 50% at 50% 0%, color-mix(in oklab, var(--glow-lime-300) 18%, transparent), transparent 70%)",
        }}
      />
      <div className="relative flex size-full flex-col gap-3 p-6">
        <div className="flex items-center gap-2">
          <div className="bg-primary size-2.5 rounded-sm" />
          <div className="bg-muted-foreground/30 h-2 w-24 rounded" />
        </div>
        <div className="bg-muted-foreground/20 h-2 w-1/3 rounded" />
        <div className="mt-2 grid flex-1 grid-cols-3 gap-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="border-border bg-card/60 rounded-lg border p-3">
              <div className="bg-muted-foreground/20 h-1.5 w-2/3 rounded" />
              <div className="bg-muted-foreground/30 mt-3 h-3 w-1/2 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const FEATURES = [
  {
    title: "One import path",
    description:
      "Every component comes from @glow/ui. Nothing to look up, nothing to guess at.",
  },
  {
    title: "Tokens, not hex",
    description:
      "Components carry no raw colours, so a theme change is one file and dark mode is free.",
  },
  {
    title: "Contrast enforced",
    description:
      "Every token pairing is audited against WCAG AA in both themes on every build.",
  },
  {
    title: "Storybook included",
    description: "Every component, every state, side by side in light and dark.",
  },
  {
    title: "Registry generated",
    description:
      "Pull any component into an app with the shadcn CLI. It is generated from source, so it cannot drift.",
  },
  {
    title: "Server-first",
    description:
      "Blocks are Server Components. Only the bits that genuinely need the client ship JavaScript.",
  },
]

export const QUOTES = [
  {
    quote:
      "Three proxies, two days, one part-time developer. The consolidation paid for itself before the sprint ended.",
    author: "John Clarke",
    role: "Engineering",
    company: "GFS",
  },
  {
    quote:
      "Every inconsistency a human learns to work around is context an agent has to be told. Removing them made both faster.",
    author: "A. Patel",
    role: "Platform lead",
    company: "GFS",
  },
  {
    quote:
      "We stopped arguing about spacing in review. The tokens decided it, and the reviews got shorter.",
    author: "M. Okonkwo",
    role: "Frontend",
    company: "GFS",
  },
]
