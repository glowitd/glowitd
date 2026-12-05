import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { CheckIcon, CopyIcon, GlobeIcon, MailIcon } from "lucide-react"

import { Input } from "../../src/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../../src/components/input-group"
import { Label } from "../../src/components/label"
import { SearchInput } from "../../src/components/search-input"

const meta: Meta = { title: "Components/InputGroup", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

function Row({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

function CopyKeyButton() {
  const [copied, setCopied] = React.useState(false)
  return (
    <InputGroupButton
      aria-label={copied ? "Copied" : "Copy API key"}
      onClick={() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </InputGroupButton>
  )
}

/** A text prefix, a text suffix, an icon and a button, beside a bare `Input` for comparison. */
export const Addons: Story = {
  render: () => (
    <div className="grid max-w-sm gap-5">
      <Row id="plain" label="Plain Input, for comparison">
        <Input id="plain" placeholder="acme.dev" />
      </Row>
      <Row id="domain" label="Domain">
        <InputGroup>
          <InputGroupAddon>https://</InputGroupAddon>
          <InputGroupInput id="domain" placeholder="acme.dev" />
        </InputGroup>
      </Row>
      <Row id="site" label="Site name">
        <InputGroup>
          <InputGroupInput id="site" placeholder="acme" />
          <InputGroupAddon align="end">.glow.app</InputGroupAddon>
        </InputGroup>
      </Row>
      <Row id="price" label="Price (GBP)">
        <InputGroup>
          <InputGroupAddon>£</InputGroupAddon>
          <InputGroupInput id="price" inputMode="decimal" placeholder="0.00" />
          <InputGroupAddon align="end">per seat</InputGroupAddon>
        </InputGroup>
      </Row>
      <Row id="email" label="Email">
        <InputGroup>
          <InputGroupAddon>
            <MailIcon />
          </InputGroupAddon>
          <InputGroupInput id="email" type="email" placeholder="sam@acme.dev" />
        </InputGroup>
      </Row>
      <Row id="region" label="Region">
        <InputGroup>
          <InputGroupAddon>
            <GlobeIcon />
          </InputGroupAddon>
          <InputGroupInput id="region" placeholder="lhr1" />
          <InputGroupAddon align="end">eu-west-2</InputGroupAddon>
        </InputGroup>
      </Row>
      <Row id="key" label="API key">
        <InputGroup>
          <InputGroupInput id="key" readOnly defaultValue="glow_live_3f9a7c21" className="font-mono" />
          <InputGroupAddon align="end">
            <CopyKeyButton />
          </InputGroupAddon>
        </InputGroup>
      </Row>
      <Row id="disabled" label="Disabled">
        <InputGroup>
          <InputGroupAddon>https://</InputGroupAddon>
          <InputGroupInput id="disabled" disabled defaultValue="acme.dev" />
        </InputGroup>
      </Row>
    </div>
  ),
}

/** `aria-invalid` on the input draws the error border on the whole group. */
export const Invalid: Story = {
  render: () => (
    <div className="grid max-w-sm gap-5">
      <Row id="weight" label="Weight (kg)">
        <InputGroup>
          <InputGroupInput id="weight" inputMode="decimal" defaultValue="-4" aria-invalid />
          <InputGroupAddon align="end">kg</InputGroupAddon>
        </InputGroup>
      </Row>
      <Row id="invalid-domain" label="Domain">
        <InputGroup>
          <InputGroupAddon>https://</InputGroupAddon>
          <InputGroupInput id="invalid-domain" defaultValue="acme dev" aria-invalid />
        </InputGroup>
      </Row>
    </div>
  ),
}

function ControlledSearch() {
  const [query, setQuery] = React.useState("checkout")
  return (
    <div className="grid gap-2">
      <SearchInput
        aria-label="Search deployments"
        placeholder="Search deployments…"
        value={query}
        onValueChange={setQuery}
      />
      <p className="text-muted-foreground text-xs">Query: “{query}”</p>
    </div>
  )
}

/** Uncontrolled, controlled, and disabled. The clear button shows while there is text. */
export const Search: Story = {
  render: () => (
    <div className="grid max-w-sm gap-5">
      <SearchInput aria-label="Search projects" placeholder="Search projects…" />
      <ControlledSearch />
      <SearchInput aria-label="Search (disabled)" placeholder="Search…" disabled />
    </div>
  ),
}
