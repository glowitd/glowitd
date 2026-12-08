"use client"

import * as React from "react"
import type { Label as LabelPrimitive } from "radix-ui"
import { Slot } from "radix-ui"

import { cn } from "../lib/utils"
import { Label } from "./label"

/**
 * The ids a field's parts point at each other with, from the one id its
 * wrapper generates. `Field` and `FormItem` both use this, so a field built
 * either way is wired the same.
 */
export function fieldIds(id: string) {
  return {
    controlId: `${id}-form-item`,
    descriptionId: `${id}-form-item-description`,
    messageId: `${id}-form-item-message`,
  }
}

/** The layout `Field` and `FormItem` share, so the two look identical side by side. */
export const FIELD_LAYOUT = "grid gap-2"

type FieldContextValue = ReturnType<typeof fieldIds> & {
  invalid: boolean
  hasDescription: boolean
  hasError: boolean
  setHasDescription: (present: boolean) => void
  setHasError: (present: boolean) => void
}

const FieldContext = React.createContext<FieldContextValue | null>(null)

function useField(part: string) {
  const context = React.useContext(FieldContext)
  if (!context) throw new Error(`<${part}> must be used inside <Field>`)
  return context
}

export type FieldProps = React.ComponentProps<"div"> & {
  /**
   * Marks the field invalid when its error is shown somewhere other than its
   * own `FieldError`, such as a form-level `Alert`. A `FieldError` with
   * content marks it invalid without this.
   */
  invalid?: boolean
}

/**
 * One form field: a label, a control, a description and an error, wired for
 * screen readers with no form library. Use it in a form that posts to a
 * Server Action with `useActionState`; for a form validated in the browser by
 * react-hook-form and zod, use `Form` and `FormItem`.
 *
 * `FieldLabel` names the control, `FieldControl` puts the `id`,
 * `aria-describedby` and `aria-invalid` on it, and `FieldError` renders
 * nothing until it has content, so it can stay in place permanently. The field
 * is invalid while `FieldError` has content, or when `invalid` is set.
 *
 * Here `createProject` is a Server Action returning `{ values?, errors? }`,
 * with `errors.name` a string or an array of strings:
 *
 * ```tsx
 * export function NewProjectForm() {
 *   const [state, action, pending] = useActionState(createProject, {})
 *   return (
 *     <form action={action} className="grid gap-6">
 *       <Field>
 *         <FieldLabel>Name</FieldLabel>
 *         <FieldControl>
 *           <Input name="name" defaultValue={state.values?.name} />
 *         </FieldControl>
 *         <FieldDescription>Shown in the dashboard and in preview URLs.</FieldDescription>
 *         <FieldError>{state.errors?.name}</FieldError>
 *       </Field>
 *       <Button type="submit" disabled={pending}>Create project</Button>
 *     </form>
 *   )
 * }
 * ```
 */
function Field({ className, invalid: invalidProp = false, ...props }: FieldProps) {
  const id = React.useId()
  const [hasDescription, setHasDescription] = React.useState(false)
  const [hasError, setHasError] = React.useState(false)
  const invalid = invalidProp || hasError

  const value = React.useMemo<FieldContextValue>(
    () => ({ ...fieldIds(id), invalid, hasDescription, hasError, setHasDescription, setHasError }),
    [id, invalid, hasDescription, hasError]
  )

  return (
    <FieldContext.Provider value={value}>
      <div
        data-slot="field"
        data-invalid={invalid}
        className={cn(FIELD_LAYOUT, className)}
        {...props}
      />
    </FieldContext.Provider>
  )
}

/**
 * The field's label. It points at the control with `htmlFor`, and turns
 * destructive while the field is invalid.
 *
 * ```tsx
 * <FieldLabel>Project name</FieldLabel>
 * ```
 */
function FieldLabel({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  const { controlId, invalid } = useField("FieldLabel")

  return (
    <Label
      data-slot="field-label"
      data-invalid={invalid}
      className={cn("data-[invalid=true]:text-destructive", className)}
      htmlFor={controlId}
      {...props}
    />
  )
}

/**
 * Wraps the control, and puts the field's `id`, `aria-describedby` and
 * `aria-invalid` on it. It renders no element of its own, so wrap exactly one
 * control: `Input`, `Textarea`, `SelectTrigger`, `Combobox`, `DatePicker`,
 * `DateRangePicker`, `SearchInput`, `NumberInput`, `TagInput`, `InputOTP`, `FileUpload` or an
 * `InputGroupInput` inside its group.
 * Do not set `id` on the control, or the label stops pointing at it.
 *
 * ```tsx
 * <FieldControl>
 *   <Input name="email" type="email" autoComplete="email" />
 * </FieldControl>
 * ```
 */
function FieldControl(props: React.ComponentProps<typeof Slot.Root>) {
  const { controlId, descriptionId, messageId, invalid, hasDescription, hasError } =
    useField("FieldControl")
  const describedBy = [hasDescription && descriptionId, hasError && messageId]
    .filter(Boolean)
    .join(" ")

  return (
    <Slot.Root
      data-slot="field-control"
      id={controlId}
      aria-describedby={describedBy || undefined}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
}

/**
 * Help text under the control, read out with it as its description.
 *
 * ```tsx
 * <FieldDescription>Shown in the dashboard and in preview URLs.</FieldDescription>
 * ```
 */
function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { descriptionId, setHasDescription } = useField("FieldDescription")

  React.useLayoutEffect(() => {
    setHasDescription(true)
    return () => setHasDescription(false)
  }, [setHasDescription])

  return (
    <p
      data-slot="field-description"
      id={descriptionId}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Drops empty strings, and joins an array of strings, as zod's `fieldErrors` gives, with spaces. */
function errorContent(children: React.ReactNode): React.ReactNode {
  if (Array.isArray(children) && children.every((c) => typeof c === "string")) {
    return children.filter(Boolean).join(" ")
  }
  if (children === "" || children === null || children === undefined || typeof children === "boolean") {
    return null
  }
  return React.Children.toArray(children).length ? children : null
}

/**
 * The field's error message. It renders nothing while it has no content, so
 * leave it in place and pass it the error, if any: a string, or an array of
 * strings, which it joins with spaces. While it has content, the field is
 * invalid and the message is part of the control's description.
 *
 * ```tsx
 * <FieldError>{state.errors?.name}</FieldError>
 * ```
 */
function FieldError({ className, children, ...props }: React.ComponentProps<"p">) {
  const { messageId, setHasError } = useField("FieldError")
  const body = errorContent(children)
  const present = body !== null && body !== ""

  React.useLayoutEffect(() => {
    if (!present) return
    setHasError(true)
    return () => setHasError(false)
  }, [present, setHasError])

  if (!present) return null

  return (
    <p
      data-slot="field-error"
      id={messageId}
      className={cn("text-sm text-destructive", className)}
      {...props}
    >
      {body}
    </p>
  )
}

export { Field, FieldLabel, FieldControl, FieldDescription, FieldError }
