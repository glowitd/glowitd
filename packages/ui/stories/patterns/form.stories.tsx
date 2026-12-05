import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "../../src/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../src/components/card"
import { Checkbox } from "../../src/components/checkbox"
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
import { Input } from "../../src/components/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../../src/components/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/select"
import { Textarea } from "../../src/components/textarea"

const meta: Meta = { title: "Patterns/Form", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const schema = z.object({
  name: z.string().min(3, "At least 3 characters."),
  region: z.string().min(1, "Choose a region."),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only."),
  notes: z.string().max(200, "Keep it under 200 characters.").optional(),
  // Not `.default(false)`: under zod 4 a default makes the *input* type optional
  // while the output stays required, and the resolver then disagrees with
  // `useForm<z.infer<...>>`. The initial value belongs in `defaultValues`.
  notify: z.boolean(),
})

type Values = z.infer<typeof schema>

function CreateProjectForm() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", region: "", slug: "", notes: "", notify: false },
  })

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Create a project</CardTitle>
        <CardDescription>
          Validation is driven by a zod schema — the canonical Glow form pattern.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((values) => {
              toast.success("Project created", { description: values.name })
            })}
            className="grid gap-5"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project name</FormLabel>
                  <FormControl>
                    <Input placeholder="Acme-000000" {...field} />
                  </FormControl>
                  <FormDescription>Shown in the dashboard and on every deployment.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="region"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary region</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a region" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="lhr">London</SelectItem>
                      <SelectItem value="fra">Frankfurt</SelectItem>
                      <SelectItem value="iad">Virginia</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL slug</FormLabel>
                  <FormControl>
                    <Input placeholder="checkout-service" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="Anything the team should know…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notify"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="font-normal">Notify the team on every deployment</FormLabel>
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => form.reset()}>
                Reset
              </Button>
              <Button type="submit">Book collection</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export const ValidatedForm: Story = { render: () => <CreateProjectForm /> }

/* ------------------------------------------------- without react-hook-form */

type ActionState = {
  ok?: boolean
  values?: { name?: string; slug?: string }
  errors?: { name?: string[]; slug?: string[] }
}

/**
 * Stands in for a Server Action. In an app this is an `async function` in a
 * `"use server"` file; it receives the same `FormData` and returns the same
 * shape, and the form does not change.
 */
async function createProject(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await new Promise((resolve) => setTimeout(resolve, 600))
  const values = { name: String(formData.get("name") ?? ""), slug: String(formData.get("slug") ?? "") }
  const parsed = schema.pick({ name: true, slug: true }).safeParse(values)
  if (!parsed.success) return { values, errors: z.flattenError(parsed.error).fieldErrors }
  return { ok: true, values }
}

function ServerActionProjectForm() {
  const [state, action, pending] = React.useActionState(createProject, {})

  React.useEffect(() => {
    if (state.ok) toast.success("Project created", { description: state.values?.name })
  }, [state])

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Create a project, with a Server Action</CardTitle>
        <CardDescription>
          Posts to an action with useActionState and wires each field with Field. No
          react-hook-form.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-5">
          <Field>
            <FieldLabel>Project name</FieldLabel>
            <FieldControl>
              <Input name="name" placeholder="Acme-000000" defaultValue={state.values?.name} />
            </FieldControl>
            <FieldDescription>Shown in the dashboard and on every deployment.</FieldDescription>
            <FieldError>{state.errors?.name}</FieldError>
          </Field>

          <Field>
            <FieldLabel>URL slug</FieldLabel>
            <InputGroup>
              <InputGroupAddon>glow.app/</InputGroupAddon>
              <FieldControl>
                <InputGroupInput
                  name="slug"
                  placeholder="checkout-service"
                  defaultValue={state.values?.slug}
                />
              </FieldControl>
            </InputGroup>
            <FieldError>{state.errors?.slug}</FieldError>
          </Field>

          <div className="flex justify-end">
            <Button type="submit" disabled={pending}>
              {pending ? "Creating…" : "Create project"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

/** The same fields posted to an action with `useActionState`, beside `ValidatedForm`. */
export const ServerActionForm: Story = { render: () => <ServerActionProjectForm /> }
