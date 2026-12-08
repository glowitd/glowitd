import type { Meta, StoryObj } from "@storybook/react"
import { CopyIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "../../src/components/avatar"
import { Badge } from "../../src/components/badge"
import { Button } from "../../src/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../src/components/card"
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "../../src/components/description-list"

const meta: Meta = { title: "Components/Description list", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/** An empty value: a muted em dash, labelled for screen readers. */
function NotSet() {
  return (
    <>
      <span aria-hidden className="text-muted-foreground">
        —
      </span>
      <span className="sr-only">Not set</span>
    </>
  )
}

/** Every kind of value a detail holds: text, a badge, a link, a person, an id, a copy action, nothing. */
function Items() {
  return (
    <>
      <DescriptionItem>
        <DescriptionTerm>Status</DescriptionTerm>
        <DescriptionDetails>
          <Badge variant="success">Ready</Badge>
        </DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Region</DescriptionTerm>
        <DescriptionDetails>London (lhr1)</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Domain</DescriptionTerm>
        <DescriptionDetails>
          <a href="#checkout" className="text-brand underline-offset-4 hover:underline">
            checkout.acme.dev
          </a>
        </DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Created by</DescriptionTerm>
        <DescriptionDetails className="flex items-center gap-2">
          <Avatar size="sm">
            <AvatarFallback>SR</AvatarFallback>
          </Avatar>
          Sam Rivera
        </DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Deployment ID</DescriptionTerm>
        <DescriptionDetails className="flex items-center gap-1">
          <span className="font-mono text-xs">dpl_3f9a2c71be</span>
          <Button variant="ghost" size="icon-xs" aria-label="Copy deployment ID">
            <CopyIcon />
          </Button>
        </DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Custom domain</DescriptionTerm>
        <DescriptionDetails>
          <NotSet />
        </DescriptionDetails>
      </DescriptionItem>
    </>
  )
}

/** The default. Term beside value from `md` up, stacked below, hairlines between rows. */
export const Inline: Story = {
  render: () => (
    <div className="max-w-3xl">
      <DescriptionList>
        <Items />
      </DescriptionList>
    </div>
  ),
}

/** The term always above its value, for a narrow column. */
export const Stacked: Story = {
  render: () => (
    <div className="max-w-xs">
      <DescriptionList layout="stacked">
        <Items />
      </DescriptionList>
    </div>
  ),
}

/** Stacked pairs in as many columns as fit, for a detail page's summary. */
export const Grid: Story = {
  render: () => (
    <div className="max-w-5xl">
      <DescriptionList layout="grid">
        <Items />
      </DescriptionList>
    </div>
  ),
}

/** Inline inside a card: the term colour is `muted-foreground` on `card`. */
export const InACard: Story = {
  render: () => (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Deployment</CardTitle>
      </CardHeader>
      <CardContent>
        <DescriptionList>
          <Items />
        </DescriptionList>
      </CardContent>
    </Card>
  ),
}
