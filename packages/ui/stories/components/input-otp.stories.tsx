import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "../../src/components/button"
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "../../src/components/field"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../src/components/form"
import { InputOTP } from "../../src/components/input-otp"
import { Input } from "../../src/components/input"
import { Label } from "../../src/components/label"

const meta: Meta = { title: "Components/InputOTP", parameters: { layout: "padded" } }
export default meta
type Story = StoryObj

function Labelled({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="grid w-fit gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

export const Digits: Story = {
  render: () => {
    const [completed, setCompleted] = React.useState("")
    return (
      <div className="grid gap-3">
        <Labelled id="otp-digits" label="Verification code">
          <InputOTP id="otp-digits" onComplete={setCompleted} />
        </Labelled>
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {completed ? `onComplete("${completed}")` : "Type or paste a 6-digit code."}
        </p>
      </div>
    )
  },
}

export const Alphanumeric: Story = {
  render: () => (
    <Labelled id="otp-alnum" label="Invite code">
      <InputOTP id="otp-alnum" pattern="alphanumeric" length={8} groups={[4, 4]} />
    </Labelled>
  ),
}

export const Groups: Story = {
  render: () => (
    <div className="grid gap-6">
      <Labelled id="otp-33" label="Grouped 3 and 3">
        <InputOTP id="otp-33" groups={[3, 3]} defaultValue="482" />
      </Labelled>
      <Labelled id="otp-222" label="Grouped 2, 2 and 2">
        <InputOTP id="otp-222" groups={[2, 2, 2]} />
      </Labelled>
    </div>
  ),
}

export const Invalid: Story = {
  render: () => (
    <Field invalid className="w-fit">
      <FieldLabel>Verification code</FieldLabel>
      <FieldControl>
        <InputOTP defaultValue="123456" groups={[3, 3]} />
      </FieldControl>
      <FieldError>That code isn&rsquo;t right. Check it and try again.</FieldError>
    </Field>
  ),
}

export const Disabled: Story = {
  render: () => (
    <Labelled id="otp-disabled" label="Verification code">
      <InputOTP id="otp-disabled" disabled defaultValue="12" />
    </Labelled>
  ),
}

/** Beside an `Input`, so the heights, borders and focus rings can be compared. */
export const BesideInput: Story = {
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      <Labelled id="beside-email" label="Email">
        <Input id="beside-email" className="w-56" defaultValue="sam@acme.dev" />
      </Labelled>
      <Labelled id="beside-code" label="Code">
        <InputOTP id="beside-code" groups={[3, 3]} />
      </Labelled>
    </div>
  ),
}

/** Posts to a Server Action in an app: `name` puts the code in the form data. */
export const InField: Story = {
  render: () => {
    const [received, setReceived] = React.useState<string | null>(null)
    const [error, setError] = React.useState<string | null>(null)
    return (
      <form
        className="grid w-fit gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const code = String(new FormData(event.currentTarget).get("code") ?? "")
          setError(code.length === 6 ? null : "Enter all 6 digits.")
          setReceived(code.length === 6 ? code : null)
        }}
      >
        <Field>
          <FieldLabel>Verification code</FieldLabel>
          <FieldControl>
            <InputOTP name="code" groups={[3, 3]} />
          </FieldControl>
          <FieldDescription>The 6-digit code from your authenticator app.</FieldDescription>
          <FieldError>{error}</FieldError>
        </Field>
        <Button type="submit" className="w-fit">
          Check
        </Button>
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {received ? `Form data: code=${received}` : null}
        </p>
      </form>
    )
  },
}

const schema = z.object({ code: z.string().length(6, "Enter all 6 digits.") })

export const InForm: Story = {
  render: () => {
    const [received, setReceived] = React.useState<string | null>(null)
    const form = useForm<z.infer<typeof schema>>({
      resolver: zodResolver(schema),
      defaultValues: { code: "" },
    })
    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => setReceived(v.code))} className="grid w-fit gap-4">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Verification code</FormLabel>
                <FormControl>
                  <InputOTP
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormDescription>Sent to sam@acme.dev.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-fit">
            Verify
          </Button>
          <p className="text-muted-foreground text-sm" aria-live="polite">
            {received ? `Submitted ${received}` : null}
          </p>
        </form>
      </Form>
    )
  },
}
