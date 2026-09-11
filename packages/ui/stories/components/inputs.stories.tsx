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

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {children}
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
    </div>
  )
}

export const TextFields: Story = {
  render: () => (
    <div className="grid max-w-sm gap-5">
      <Field label="Consignment reference" hint="Shown on the carrier label.">
        <Input placeholder="GFS-000000" />
      </Field>
      <Field label="Disabled">
        <Input placeholder="Read only" disabled />
      </Field>
      <Field label="Invalid" hint="Must be a valid postcode.">
        <Input defaultValue="XX" aria-invalid />
      </Field>
      <Field label="Delivery instructions">
        <Textarea placeholder="Leave in the porch…" rows={4} />
      </Field>
    </div>
  ),
}

export const Choice: Story = {
  render: () => (
    <div className="grid max-w-sm gap-6">
      <Field label="Carrier">
        <Select defaultValue="dpd">
          <SelectTrigger>
            <SelectValue placeholder="Choose a carrier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dpd">DPD</SelectItem>
            <SelectItem value="evri">Evri</SelectItem>
            <SelectItem value="royal-mail">Royal Mail</SelectItem>
            <SelectItem value="amazon">Amazon Logistics</SelectItem>
          </SelectContent>
        </Select>
      </Field>

      <div className="grid gap-3">
        <Label>Service level</Label>
        <RadioGroup defaultValue="next-day" className="gap-3">
          {[
            ["next-day", "Next day"],
            ["48h", "48 hour"],
            ["economy", "Economy"],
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
          Require a signature
        </Label>
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="notify" className="font-normal">
          Email the recipient
        </Label>
        <Switch id="notify" defaultChecked />
      </div>
    </div>
  ),
}

export const RangeAndToggles: Story = {
  render: () => (
    <div className="grid max-w-sm gap-6">
      <Field label="Parcel weight (kg)">
        <Slider defaultValue={[12]} max={30} step={1} />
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
