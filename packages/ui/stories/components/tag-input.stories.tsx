import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "../../src/components/button"
import type { ComboboxOption } from "../../src/components/combobox-list"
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
import { TagInput, type TagInputProps } from "../../src/components/tag-input"

const meta: Meta = { title: "Components/TagInput", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/** A labelled `TagInput` that prints its value under it, so a script can read it. */
function Row({ id, label, ...props }: TagInputProps & { id: string; label: string }) {
  const [value, setValue] = React.useState<string[]>(props.defaultValue ?? [])
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <TagInput id={id} {...props} defaultValue={undefined} value={value} onValueChange={setValue} />
      <p className="text-sm text-muted-foreground" data-testid={`${id}-value`}>
        Value: <output className="font-mono break-all text-foreground">{JSON.stringify(value)}</output>
      </p>
    </div>
  )
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const validateEmail = (tag: string) => (EMAIL.test(tag) ? null : "not an email address")

/** Free text: Enter, a comma or leaving the field adds a tag. */
export const FreeText: Story = {
  render: () => (
    <div className="grid max-w-md gap-6 p-6">
      <Row id="keywords" label="Keywords" placeholder="Add a keyword" defaultValue={["billing", "invoices"]} />
    </div>
  ),
}

/** `transform` lower-cases each address, and `validate` refuses anything that is not one. */
export const Emails: Story = {
  render: () => (
    <div className="grid max-w-md gap-6 p-6">
      <Row
        id="emails"
        label="Invite people"
        placeholder="name@company.com"
        transform={(text) => text.toLowerCase()}
        validate={validateEmail}
      />
    </div>
  ),
}

/** Paste "a@x.com, b@x.com" and "c@x.com" on two lines: each part becomes a tag. */
export const PasteAList: Story = {
  name: "Pasting a list",
  render: () => (
    <div className="grid max-w-md gap-6 p-6">
      <Row
        id="paste"
        label="Allowed senders"
        placeholder="Paste addresses"
        transform={(text) => text.toLowerCase()}
        validate={validateEmail}
      />
      <p className="text-sm text-muted-foreground">
        Try pasting <code className="font-mono">a@x.com, b@x.com; c@x.com</code>, or a column copied from a
        spreadsheet.
      </p>
    </div>
  ),
}

const labelOptions: ComboboxOption[] = [
  { value: "bug", label: "Bug" },
  { value: "docs", label: "Documentation" },
  { value: "perf", label: "Performance" },
  { value: "a11y", label: "Accessibility", description: "Screen readers, keyboard, contrast" },
  { value: "security", label: "Security" },
  { value: "design", label: "Design" },
  { value: "good-first-issue", label: "Good first issue" },
]

/** Local `suggestions`: the matching labels show as you type, and any other text is still added. */
export const Suggestions: Story = {
  render: () => (
    <div className="grid max-w-md gap-6 p-6">
      <Row
        id="labels"
        label="Labels"
        placeholder="Add a label"
        suggestions={labelOptions}
        defaultValue={["bug"]}
      />
    </div>
  ),
}

const people: ComboboxOption[] = [
  "Ada Lovelace",
  "Alan Turing",
  "Barbara Liskov",
  "Edsger Dijkstra",
  "Grace Hopper",
  "Katherine Johnson",
  "Ken Thompson",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Radia Perlman",
].map((name) => ({
  value: `${name.split(" ")[0]!.toLowerCase()}@acme.dev`,
  label: name,
  description: `${name.split(" ")[0]!.toLowerCase()}@acme.dev`,
}))

/** A fake server: filters `people` after a delay. */
function searchPeople(query: string) {
  return new Promise<ComboboxOption[]>((resolve) =>
    setTimeout(() => {
      const q = query.toLowerCase()
      resolve(people.filter((p) => p.label.toLowerCase().includes(q) || p.value.includes(q)))
    }, 600)
  )
}

function ServerDemo() {
  const [value, setValue] = React.useState<string[]>([])
  const [options, setOptions] = React.useState<ComboboxOption[]>([])
  const [loading, setLoading] = React.useState(false)
  const latest = React.useRef(0)

  const search = React.useCallback((query: string) => {
    const id = ++latest.current
    if (!query) {
      setOptions([])
      setLoading(false)
      return
    }
    setLoading(true)
    searchPeople(query).then((results) => {
      if (id !== latest.current) return
      setOptions(results)
      setLoading(false)
    })
  }, [])

  return (
    <div className="grid max-w-md gap-2 p-6">
      <Label htmlFor="reviewers">Reviewers (searched on a fake server, 600 ms)</Label>
      <TagInput
        id="reviewers"
        value={value}
        onValueChange={setValue}
        suggestions={options}
        onSearchChange={search}
        loading={loading}
        transform={(text) => text.toLowerCase()}
        validate={validateEmail}
        placeholder="Name or email"
      />
      <p className="text-sm text-muted-foreground" data-testid="reviewers-value">
        Value: <output className="font-mono break-all text-foreground">{JSON.stringify(value)}</output>
      </p>
    </div>
  )
}

/** Suggestions from a server, with `onSearchChange` and `loading`. */
export const ServerSuggestions: Story = { render: () => <ServerDemo /> }

/** `maxTags={3}`: a fourth tag is refused, with the limit as its reason. */
export const MaxTags: Story = {
  render: () => (
    <div className="grid max-w-md gap-6 p-6">
      <Row id="domains" label="Allowed domains (up to 3)" maxTags={3} defaultValue={["acme.dev", "acme.io"]} />
    </div>
  ),
}

/** Long lists wrap onto more lines, and `size="sm"`. */
export const Wrapping: Story = {
  render: () => (
    <div className="grid max-w-md gap-6 p-6">
      <Row
        id="many"
        label="Recipients"
        defaultValue={[
          "ada@acme.dev",
          "alan@acme.dev",
          "barbara@acme.dev",
          "edsger@acme.dev",
          "grace@acme.dev",
          "katherine@acme.dev",
          "a-very-long-address-for-a-shared-mailbox@subsidiary.acme.dev",
        ]}
      />
      <Row id="small" label="Small" size="sm" defaultValue={["api", "web"]} />
    </div>
  ),
}

/** Invalid and disabled. */
export const States: Story = {
  render: () => (
    <div className="grid max-w-md gap-6 p-6">
      <Field invalid>
        <FieldLabel>Keywords</FieldLabel>
        <FieldControl>
          <TagInput defaultValue={["billing"]} />
        </FieldControl>
        <FieldError>Add at least two keywords.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Disabled</FieldLabel>
        <FieldControl>
          <TagInput disabled defaultValue={["api", "web", "worker"]} placeholder="Add a tag" />
        </FieldControl>
      </Field>
    </div>
  ),
}

type InviteState = {
  values?: { invite?: string[] }
  errors?: { invite?: string }
  sent?: string
}

/** Stands in for a Server Action: it reads one `invite` entry per tag from `FormData`. */
async function sendInvites(_previous: InviteState, formData: FormData): Promise<InviteState> {
  const invite = formData.getAll("invite").map(String)
  await new Promise((resolve) => setTimeout(resolve, 300))
  if (invite.length === 0) return { values: { invite }, errors: { invite: "Add at least one address." } }
  return { values: { invite }, sent: `Received invite=${JSON.stringify(invite)}.` }
}

function FieldDemo() {
  const [state, action, pending] = React.useActionState(sendInvites, {})
  return (
    <form action={action} className="grid max-w-md gap-6 p-6">
      <Field>
        <FieldLabel>Invite people</FieldLabel>
        <FieldControl>
          <TagInput
            name="invite"
            placeholder="name@company.com"
            defaultValue={state.values?.invite}
            transform={(text) => text.toLowerCase()}
            validate={validateEmail}
            maxTags={10}
          />
        </FieldControl>
        <FieldDescription>Paste a list, or press Enter after each address.</FieldDescription>
        <FieldError>{state.errors?.invite}</FieldError>
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send invites"}
      </Button>
      {state.sent ? (
        <p className="text-sm text-success" data-testid="sent">
          {state.sent}
        </p>
      ) : null}
    </form>
  )
}

/** Inside `FieldControl`, posting one hidden input per tag to a Server Action. */
export const InFieldWithServerAction: Story = { render: () => <FieldDemo /> }

const schema = z.object({
  labels: z.array(z.string()).min(1, "Add at least one label.").max(4, "At most 4 labels."),
})

function FormDemo() {
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { labels: [] } })
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) => toast.success(`Labels: ${values.labels.join(", ")}`))}
        className="grid max-w-md gap-4 p-6"
      >
        <FormField
          control={form.control}
          name="labels"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Labels</FormLabel>
              <FormControl>
                <TagInput
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  suggestions={labelOptions}
                  placeholder="Add a label"
                />
              </FormControl>
              <FormDescription>Up to 4.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Save labels</Button>
      </form>
    </Form>
  )
}

/** Inside `FormControl`: react-hook-form holds the `string[]`. */
export const InForm: Story = { name: "In a Form", render: () => <FormDemo /> }
