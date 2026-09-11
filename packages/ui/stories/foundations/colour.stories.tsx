import type { Meta, StoryObj } from "@storybook/react"

import { palette } from "../../src/lib/tokens"

const meta: Meta = {
  title: "Foundations/Colour",
  parameters: { layout: "fullscreen" },
}
export default meta
type Story = StoryObj

const SEMANTIC: { token: string; use: string }[] = [
  { token: "background", use: "Page canvas" },
  { token: "foreground", use: "Default text" },
  { token: "card", use: "Card / panel surface" },
  { token: "card-foreground", use: "Text inside a card" },
  { token: "popover", use: "Floating surfaces" },
  { token: "primary", use: "Brand action — the lime" },
  { token: "primary-foreground", use: "Label on primary" },
  { token: "secondary", use: "Quiet action surface" },
  { token: "muted", use: "Subdued surface" },
  { token: "muted-foreground", use: "Secondary text" },
  { token: "accent", use: "Hover / highlight tint" },
  { token: "accent-foreground", use: "Text on accent" },
  { token: "destructive", use: "Danger" },
  { token: "success", use: "Success" },
  { token: "warning", use: "Warning" },
  { token: "info", use: "Information" },
  { token: "border", use: "Hairlines" },
  { token: "input", use: "Field borders" },
  { token: "ring", use: "Focus ring" },
  { token: "surface", use: "Elevation 0" },
  { token: "surface-raised", use: "Elevation +1" },
  { token: "surface-sunken", use: "Elevation −1" },
]

function Swatch({ value, name, note }: { value: string; name: string; note?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="border-border size-10 shrink-0 rounded-md border"
        style={{ background: value }}
      />
      <div className="min-w-0">
        <p className="font-mono text-xs font-medium">{name}</p>
        {note ? <p className="text-muted-foreground truncate text-xs">{note}</p> : null}
      </div>
    </div>
  )
}

export const SemanticTokens: Story = {
  render: () => (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-muted-foreground">Use these</p>
        <h2 className="mt-1 text-lg font-semibold">Semantic tokens</h2>
        <p className="text-muted-foreground mt-1 max-w-prose text-sm">
          Every colour in an app must come from this list, via a Tailwind utility such as{" "}
          <code className="bg-muted rounded px-1 font-mono text-xs">bg-primary</code> or{" "}
          <code className="bg-muted rounded px-1 font-mono text-xs">text-muted-foreground</code>.
          They re-point automatically between light and dark.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SEMANTIC.map((s) => (
          <Swatch key={s.token} value={`var(--${s.token})`} name={`--${s.token}`} note={s.use} />
        ))}
      </div>
    </div>
  ),
}

export const PrimitiveRamps: Story = {
  render: () => (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-muted-foreground">Reference only</p>
        <h2 className="mt-1 text-lg font-semibold">Primitive ramps</h2>
        <p className="text-muted-foreground mt-1 max-w-prose text-sm">
          The raw palette behind the semantic tokens. Do not reference these in application code —
          they do not change with the theme.
        </p>
      </div>
      {(["lime", "neutral"] as const).map((ramp) => (
        <div key={ramp}>
          <p className="eyebrow mb-3">{ramp}</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(palette[ramp]).map(([step, hex]) => (
              <div key={step} className="w-20">
                <div className="border-border h-14 rounded-md border" style={{ background: hex }} />
                <p className="mt-1 font-mono text-[10px]">{step}</p>
                <p className="text-muted-foreground font-mono text-[10px] uppercase">{hex}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
}

export const ChartSeries: Story = {
  render: () => (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Chart series</h2>
      <div className="flex flex-wrap gap-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <Swatch key={n} value={`var(--chart-${n})`} name={`--chart-${n}`} />
        ))}
      </div>
    </div>
  ),
}
