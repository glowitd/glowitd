import type { Meta, StoryObj } from "@storybook/react"

import { Code } from "../../src/components/code"
import { CodeBlock } from "../../src/docs/code-block"
import { Eyebrow } from "../../src/components/eyebrow"
import { Kbd } from "../../src/components/kbd"

const meta: Meta = { title: "Foundations/Typography", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

export const Scale: Story = {
  render: () => (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-1">
        <Eyebrow>Section label</Eyebrow>
        <p className="text-muted-foreground font-mono text-xs">
          {"<Eyebrow>"} — eyebrow, mono, uppercase, tracked
        </p>
      </div>
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Display — text-3xl font-semibold</h1>
        <p className="text-muted-foreground font-mono text-xs">Page titles only, one per screen</p>
      </div>
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Heading — text-2xl font-semibold</h2>
        <h3 className="text-lg font-semibold">Subheading — text-lg font-semibold</h3>
        <h4 className="text-sm font-medium">Label — text-sm font-medium</h4>
      </div>
      <div className="space-y-1">
        <p className="text-sm">
          Body — text-sm. The default for everything. Glow is a dense, information-first system:
          body copy is 14px, not 16px, so tables and forms stay compact.
        </p>
        <p className="text-muted-foreground text-sm">
          Secondary body — text-sm text-muted-foreground.
        </p>
        <p className="text-muted-foreground text-xs">Caption — text-xs text-muted-foreground.</p>
      </div>
      <div className="space-y-2">
        <p className="text-sm">
          Inline code reads as <Code>acme-platform</Code>, and keys as <Kbd>⌘</Kbd>{" "}
          <Kbd>K</Kbd>.
        </p>
        <CodeBlock>{`pnpm add @glowitd/ui\nimport { Button } from "@glowitd/ui"`}</CodeBlock>
      </div>
    </div>
  ),
}

export const Families: Story = {
  render: () => (
    <div className="max-w-2xl space-y-4">
      <div>
        <Eyebrow tone="muted">font-sans</Eyebrow>
        <p className="font-sans text-lg">The quick brown fox jumps over the lazy dog — 0123456789</p>
      </div>
      <div>
        <Eyebrow tone="muted">font-mono</Eyebrow>
        <p className="font-mono text-lg">The quick brown fox jumps over the lazy dog — 0123456789</p>
      </div>
      <p className="text-muted-foreground text-sm">
        Both families are set from <Code>--font-glow-sans</Code> and <Code>--font-glow-mono</Code>.
        Apps override them by setting those variables from{" "}
        <Code>next/font</Code>; if unset, sensible system stacks are used.
      </p>
    </div>
  ),
}
