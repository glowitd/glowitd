import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"

import { Stepper } from "../../src/components/stepper"
import type { StepperStep } from "../../src/lib/wizard-model"

const meta: Meta = { title: "Components/Stepper", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const order: StepperStep[] = [
  { id: "placed", label: "Order placed", state: "complete" },
  { id: "packed", label: "Packed", state: "complete" },
  { id: "shipped", label: "Shipped", state: "current" },
  { id: "delivered", label: "Delivered" },
]

/** An order's progress on a status page: no wizard, no clicks. */
export const Horizontal: Story = {
  render: () => (
    <div className="max-w-4xl">
      <Stepper steps={order} />
    </div>
  ),
}

/** Every state at once: complete, error, current, upcoming, and an optional step. */
export const EveryState: Story = {
  render: () => (
    <div className="max-w-4xl">
      <Stepper
        steps={[
          { id: "account", label: "Account", description: "Name and email", state: "complete" },
          { id: "billing", label: "Billing", description: "Card declined", state: "error" },
          { id: "team", label: "Team", description: "Invite colleagues", state: "current" },
          { id: "domain", label: "Domain", description: "Point your DNS", optional: true },
          { id: "review", label: "Review" },
        ]}
      />
    </div>
  ),
}

/** Vertical, with descriptions: for a sidebar beside the step's content. */
export const Vertical: Story = {
  render: () => (
    <div className="max-w-xs">
      <Stepper
        orientation="vertical"
        steps={[
          { id: "source", label: "Choose a source", description: "CSV, JSON or a database", state: "complete" },
          { id: "map", label: "Map columns", description: "Match fields to columns", state: "error" },
          { id: "review", label: "Review", description: "Check 1,240 rows", state: "current" },
          { id: "notify", label: "Notify", description: "Email the team", optional: true },
          { id: "import", label: "Import" },
        ]}
      />
    </div>
  ),
}

/**
 * With `onStepClick`, complete and error steps are buttons; the current and
 * upcoming steps stay plain text. The last click shows under the stepper.
 */
export const Clickable: Story = {
  render: function Render() {
    const [clicked, setClicked] = React.useState<string | null>(null)
    return (
      <div className="grid max-w-4xl gap-4">
        <Stepper steps={order} onStepClick={setClicked} />
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {clicked ? `Clicked: ${clicked}` : "Click a complete step."}
        </p>
      </div>
    )
  },
}

/**
 * In a container narrower than 42rem, a horizontal stepper collapses to one
 * line and a `Progress` bar: five labels do not fit at 390 px.
 */
export const Collapsed: Story = {
  render: () => (
    <div className="max-w-[358px]">
      <Stepper
        steps={[
          { id: "account", label: "Account", state: "complete" },
          { id: "details", label: "Details", state: "current" },
          { id: "team", label: "Team" },
          { id: "domain", label: "Domain", optional: true },
          { id: "review", label: "Review" },
        ]}
      />
    </div>
  ),
}
