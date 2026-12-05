import type { Meta, StoryObj } from "@storybook/react"

import { Alert, AlertDescription, AlertTitle } from "../../src/components/alert"
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "../../src/components/field"
import { Input } from "../../src/components/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../../src/components/input-group"
import { Textarea } from "../../src/components/textarea"

const meta: Meta = { title: "Components/Field", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/** A description and an error together: both are in the control's description. */
export const WithDescriptionAndError: Story = {
  render: () => (
    <div className="grid max-w-sm gap-6">
      <Field>
        <FieldLabel>Project name</FieldLabel>
        <FieldControl>
          <Input name="name" placeholder="Acme-000000" />
        </FieldControl>
        <FieldDescription>Shown in the dashboard and in preview URLs.</FieldDescription>
        <FieldError />
      </Field>
      <Field>
        <FieldLabel>URL slug</FieldLabel>
        <FieldControl>
          <Input name="slug" defaultValue="Checkout Service" />
        </FieldControl>
        <FieldDescription>Used in every preview URL.</FieldDescription>
        <FieldError>Lowercase letters, numbers and hyphens only.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Notes</FieldLabel>
        <FieldControl>
          <Textarea name="notes" rows={3} placeholder="Anything the team should know…" />
        </FieldControl>
        <FieldError>{["Keep it under 200 characters.", "Remove the link."]}</FieldError>
      </Field>
    </div>
  ),
}

/** A grouped input, wired the same way as a plain one. */
export const WithInputGroup: Story = {
  render: () => (
    <div className="grid max-w-sm gap-6">
      <Field>
        <FieldLabel>Domain</FieldLabel>
        <InputGroup>
          <InputGroupAddon>https://</InputGroupAddon>
          <FieldControl>
            <InputGroupInput name="domain" defaultValue="acme dev" />
          </FieldControl>
        </InputGroup>
        <FieldDescription>Without a path.</FieldDescription>
        <FieldError>Domains cannot contain spaces.</FieldError>
      </Field>
    </div>
  ),
}

/** `invalid` for an error shown somewhere else, here a form-level alert. */
export const InvalidFromElsewhere: Story = {
  render: () => (
    <div className="grid max-w-sm gap-6">
      <Alert variant="destructive">
        <AlertTitle>That email is already on the team</AlertTitle>
        <AlertDescription>Invite someone else, or resend their invitation.</AlertDescription>
      </Alert>
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <FieldControl>
          <Input name="email" type="email" defaultValue="sam@acme.dev" />
        </FieldControl>
      </Field>
    </div>
  ),
}
