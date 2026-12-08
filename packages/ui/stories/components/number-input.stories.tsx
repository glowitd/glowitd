import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "../../src/components/button"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "../../src/components/field"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../src/components/form"
import { Label } from "../../src/components/label"
import { NumberInput, type NumberInputProps } from "../../src/components/number-input"

const meta: Meta = { title: "Components/NumberInput", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/** A labelled `NumberInput` that prints its value under it, so a script can read it. */
function Row({ id, label, ...props }: NumberInputProps & { id: string; label: string }) {
  const [value, setValue] = React.useState<number | null>(props.defaultValue ?? null)
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <NumberInput id={id} {...props} onValueChange={setValue} />
      <p className="text-sm text-muted-foreground" data-testid={`${id}-value`}>
        Value: <output className="font-mono text-foreground">{value === null ? "null" : String(value)}</output>
      </p>
    </div>
  )
}

/** A plain number, an amount in dollars and a fraction shown as a percentage. */
export const ValueTypes: Story = {
  render: () => (
    <div className="grid max-w-xs gap-6 p-6">
      <Row id="requests" label="Requests per minute" defaultValue={12500} />
      <Row id="price" label="Price" valueType="currency" step={0.01} min={0} defaultValue={1234.5} />
      <Row id="rollout" label="Rollout" valueType="percent" min={0} max={1} defaultValue={0.25} />
    </div>
  ),
}

/** The same values read and shown in `de` and `en-US`. In `de`, "1.234,5" is 1234.5. */
export const Locales: Story = {
  render: () => (
    <div className="grid max-w-xs gap-6 p-6">
      <Row id="amount-de" label="Betrag (de)" locale="de" valueType="currency" currency="EUR" defaultValue={1234.5} />
      <Row id="amount-us" label="Amount (en-US)" valueType="currency" defaultValue={1234.5} />
      <Row id="count-de" label="Anzahl (de)" locale="de" />
    </div>
  ),
}

/** `min`, `max`, `step` and `largeStep`. The buttons disable at the limits, and the value clamps on blur. */
export const Limits: Story = {
  render: () => (
    <div className="grid max-w-xs gap-6 p-6">
      <Row id="replicas" label="Replicas (10 to 20)" min={10} max={20} step={1} defaultValue={10} />
      <Row id="timeout" label="Timeout in seconds (0 to 60, step 0.5)" min={0} max={60} step={0.5} largeStep={5} defaultValue={30} />
    </div>
  ),
}

/** `buttons={false}`, for a narrow space such as a table cell, and `size="sm"`. */
export const NoButtons: Story = {
  render: () => (
    <div className="grid max-w-xs gap-6 p-6">
      <Row id="plain" label="No buttons" buttons={false} defaultValue={42} />
      <Row id="small" label="Small" size="sm" defaultValue={42} />
    </div>
  ),
}

/** Invalid, disabled and read-only. */
export const States: Story = {
  render: () => (
    <div className="grid max-w-xs gap-6 p-6">
      <Field invalid>
        <FieldLabel>Seats</FieldLabel>
        <FieldControl>
          <NumberInput min={1} defaultValue={0} />
        </FieldControl>
        <FieldError>A plan needs at least 1 seat.</FieldError>
      </Field>
      <Row id="disabled" label="Disabled" disabled defaultValue={8} />
      <Row id="readonly" label="Read-only" readOnly valueType="currency" defaultValue={49} />
    </div>
  ),
}

type ScalingState = {
  values?: { replicas?: number; budget?: number | null }
  errors?: { replicas?: string; budget?: string }
  saved?: string
}

/** Stands in for a Server Action: it reads the hidden inputs from `FormData`. */
async function saveScaling(_previous: ScalingState, formData: FormData): Promise<ScalingState> {
  const replicasText = String(formData.get("replicas") ?? "")
  const budgetText = String(formData.get("budget") ?? "")
  const replicas = replicasText === "" ? Number.NaN : Number(replicasText)
  const budget = budgetText === "" ? null : Number(budgetText)
  await new Promise((resolve) => setTimeout(resolve, 300))
  const errors: ScalingState["errors"] = {}
  if (!Number.isInteger(replicas)) errors.replicas = "Enter how many replicas to run."
  if (budget !== null && !Number.isFinite(budget)) errors.budget = "Enter an amount."
  if (errors.replicas || errors.budget) return { values: { budget }, errors }
  return {
    values: { replicas, budget },
    saved: `Received replicas=${JSON.stringify(replicasText)} and budget=${JSON.stringify(budgetText)}.`,
  }
}

function FieldDemo() {
  const [state, action, pending] = React.useActionState(saveScaling, {})
  return (
    <form action={action} className="grid w-72 gap-6 p-6">
      <Field>
        <FieldLabel>Replicas</FieldLabel>
        <FieldControl>
          <NumberInput name="replicas" min={1} max={20} step={1} defaultValue={state.values?.replicas ?? null} />
        </FieldControl>
        <FieldDescription>From 1 to 20.</FieldDescription>
        <FieldError>{state.errors?.replicas}</FieldError>
      </Field>
      <Field>
        <FieldLabel>Monthly budget</FieldLabel>
        <FieldControl>
          <NumberInput
            name="budget"
            locale="de"
            valueType="currency"
            currency="EUR"
            min={0}
            step={0.01}
            defaultValue={state.values?.budget ?? null}
          />
        </FieldControl>
        <FieldDescription>Typed the German way: 1.234,5 is 1234.5.</FieldDescription>
        <FieldError>{state.errors?.budget}</FieldError>
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </Button>
      {state.saved ? (
        <p className="text-sm text-success" data-testid="saved">
          {state.saved}
        </p>
      ) : null}
    </form>
  )
}

/** Inside `FieldControl`, posting the plain number to a Server Action through the hidden input. */
export const InFieldWithServerAction: Story = { render: () => <FieldDemo /> }

const schema = z.object({
  discount: z
    .number()
    .min(0.05, "At least 5%.")
    .max(0.5, "At most 50%.")
    .nullable()
    .refine((value) => value !== null, "Enter a discount."),
})

function FormDemo() {
  const form = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { discount: null } })
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) => toast.success(`Discount: ${values.discount}`))}
        className="grid w-72 gap-4 p-6"
      >
        <FormField
          control={form.control}
          name="discount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Discount</FormLabel>
              <FormControl>
                <NumberInput
                  valueType="percent"
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                />
              </FormControl>
              <FormDescription>Between 5% and 50%.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Apply discount</Button>
      </form>
    </Form>
  )
}

/** Inside `FormControl`: react-hook-form holds the `number | null`. */
export const InForm: Story = { name: "In a Form", render: () => <FormDemo /> }
