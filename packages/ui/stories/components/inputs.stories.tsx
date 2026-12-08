import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"

import { Checkbox } from "../../src/components/checkbox"
import { Input } from "../../src/components/input"
import { Label } from "../../src/components/label"
import { RadioGroup, RadioGroupItem } from "../../src/components/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/select"
import { Slider } from "../../src/components/slider"
import { Switch } from "../../src/components/switch"
import { Textarea } from "../../src/components/textarea"
import { Toggle } from "../../src/components/toggle"
import { ToggleGroup, ToggleGroupItem } from "../../src/components/toggle-group"

const meta: Meta = { title: "Components/Inputs", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

function Field({ id, label, hint, children }: { id?: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
    </div>
  )
}

export const TextFields: Story = {
  render: () => (
    <div className="grid max-w-sm gap-5">
      <Field id="project-name" label="Project name" hint="Shown in the dashboard.">
        <Input id="project-name" placeholder="Acme-000000" />
      </Field>
      <Field id="read-only" label="Disabled">
        <Input id="read-only" placeholder="Read only" disabled />
      </Field>
      <Field id="invalid-name" label="Invalid" hint="Lowercase letters, numbers and hyphens only.">
        <Input id="invalid-name" defaultValue="Checkout Service" aria-invalid />
      </Field>
      <Field id="delivery" label="Delivery instructions">
        <Textarea id="delivery" placeholder="Anything the team should know…" rows={4} />
      </Field>
    </div>
  ),
}

export const Choice: Story = {
  render: () => (
    <div className="grid max-w-sm gap-6">
      <Field id="region" label="Region">
        <Select defaultValue="dpd">
          <SelectTrigger id="region">
            <SelectValue placeholder="Choose a region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="lhr">London</SelectItem>
            <SelectItem value="fra">Frankfurt</SelectItem>
            <SelectItem value="iad">Virginia</SelectItem>
            <SelectItem value="syd">Sydney</SelectItem>
          </SelectContent>
        </Select>
      </Field>

      <div className="grid gap-3">
        <Label>Plan</Label>
        <RadioGroup defaultValue="next-day" className="gap-3">
          {[
            ["starter", "Starter"],
            ["team", "Team"],
            ["enterprise", "Enterprise"],
          ].map(([value, label]) => (
            <div key={value} className="flex items-center gap-2">
              <RadioGroupItem value={value} id={value} />
              <Label htmlFor={value} className="font-normal">
                {label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox id="signature" defaultChecked />
        <Label htmlFor="signature" className="font-normal">
          Notify the team
        </Label>
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="notify" className="font-normal">
          Email the owner
        </Label>
        <Switch id="notify" defaultChecked />
      </div>
    </div>
  ),
}

export const RangeAndToggles: Story = {
  render: () => (
    <div className="grid max-w-sm gap-6">
      <Field label="Storage limit (GB)">
        <Slider aria-label="Storage limit (GB)" defaultValue={[12]} max={30} step={1} />
      </Field>
      <div className="flex items-center gap-2">
        <Toggle aria-label="Bold">B</Toggle>
        <Toggle aria-label="Italic" defaultPressed>
          I
        </Toggle>
      </div>
      <ToggleGroup type="single" defaultValue="grid" variant="outline">
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
        <ToggleGroupItem value="map">Map</ToggleGroupItem>
      </ToggleGroup>
    </div>
  ),
}
