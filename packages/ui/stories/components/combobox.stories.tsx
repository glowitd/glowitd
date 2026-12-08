import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { BoxesIcon, GlobeIcon, ServerIcon } from "lucide-react"

import { Button } from "../../src/components/button"
import { Combobox, type ComboboxOption } from "../../src/components/combobox"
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

const meta: Meta = { title: "Components/Combobox", parameters: { layout: "padded" } }
export default meta
type Story = StoryObj

const countries: ComboboxOption[] = [
  "Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Chile", "Denmark",
  "Estonia", "Finland", "France", "Germany", "Greece", "Iceland", "India", "Ireland",
  "Italy", "Japan", "Kenya", "Mexico", "Netherlands", "New Zealand", "Norway", "Poland",
  "Portugal", "Singapore", "South Africa", "Spain", "Sweden", "Switzerland",
  "United Kingdom", "United States",
].map((name) => ({ value: name.toLowerCase().replace(/\s+/g, "-"), label: name }))

const regions: ComboboxOption[] = [
  { value: "lhr1", label: "London", description: "eu-west-2", icon: <GlobeIcon /> },
  { value: "fra1", label: "Frankfurt", description: "eu-central-1", icon: <GlobeIcon /> },
  { value: "iad1", label: "Washington, D.C.", description: "us-east-1", icon: <GlobeIcon /> },
  { value: "sfo1", label: "San Francisco", description: "us-west-1", icon: <GlobeIcon /> },
  { value: "syd1", label: "Sydney", description: "Unavailable on your plan", icon: <GlobeIcon />, disabled: true },
]

const services: ComboboxOption[] = [
  "api", "web", "worker", "billing", "search", "notifications", "auth", "cron", "gateway", "media",
].map((name) => ({ value: name, label: name, icon: name === "worker" ? <ServerIcon /> : <BoxesIcon /> }))

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="grid w-72 gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

export const Single: Story = {
  render: () => (
    <div className="grid gap-6">
      <Field id="country" label="Country">
        <Combobox id="country" name="country" options={countries} placeholder="Choose a country" searchPlaceholder="Search countries…" />
      </Field>
      <Field id="region" label="Region (icons, descriptions, a disabled option)">
        <Combobox id="region" options={regions} defaultValue="fra1" placeholder="Choose a region" />
      </Field>
      <Field id="region-sm" label='size="sm"'>
        <Combobox id="region-sm" size="sm" options={regions} defaultValue="lhr1" />
      </Field>
    </div>
  ),
}

function MultipleDemo() {
  const [value, setValue] = React.useState<string[]>(["api", "web", "worker", "billing"])
  return (
    <div className="grid gap-6">
      <Field id="services" label="Services">
        <Combobox
          id="services"
          multiple
          options={services}
          value={value}
          onValueChange={setValue}
          placeholder="Choose services"
        />
      </Field>
      <p className="text-muted-foreground text-sm">Value: {JSON.stringify(value)}</p>
      <div className="grid w-full max-w-[28rem] gap-2">
        <Label htmlFor="services-wide">Wider, so more chips fit</Label>
        <Combobox id="services-wide" name="services" multiple options={services} defaultValue={["api", "web", "worker"]} />
      </div>
    </div>
  )
}

export const Multiple: Story = { render: () => <MultipleDemo /> }

/** A fake server: filters `countries` after a delay. */
function searchCountries(query: string) {
  return new Promise<ComboboxOption[]>((resolve) =>
    setTimeout(
      () => resolve(countries.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))),
      600
    )
  )
}

function AsyncDemo() {
  const [value, setValue] = React.useState("japan")
  const [options, setOptions] = React.useState<ComboboxOption[]>([])
  const [loading, setLoading] = React.useState(true)
  const latest = React.useRef(0)

  const search = React.useCallback((query: string) => {
    const id = ++latest.current
    setLoading(true)
    searchCountries(query).then((results) => {
      if (id !== latest.current) return
      setOptions(results)
      setLoading(false)
    })
  }, [])

  React.useEffect(() => search(""), [search])

  return (
    <Field id="async" label="Country (searched on a fake server, 600 ms)">
      <Combobox
        id="async"
        options={options}
        value={value}
        onValueChange={setValue}
        onSearchChange={search}
        loading={loading}
        placeholder="Choose a country"
        emptyText="No country matches."
      />
    </Field>
  )
}

export const Async: Story = { render: () => <AsyncDemo /> }

export const Disabled: Story = {
  render: () => (
    <div className="grid gap-6">
      <Field id="disabled-single" label="Single">
        <Combobox id="disabled-single" disabled options={regions} defaultValue="lhr1" />
      </Field>
      <Field id="disabled-multi" label="Multiple">
        <Combobox id="disabled-multi" disabled multiple options={services} defaultValue={["api", "web"]} />
      </Field>
    </div>
  ),
}

export const Invalid: Story = {
  render: () => (
    <div className="grid gap-6">
      <Field id="invalid-single" label="Single">
        <Combobox id="invalid-single" aria-invalid options={countries} placeholder="Choose a country" />
      </Field>
      <Field id="invalid-multi" label="Multiple">
        <Combobox id="invalid-multi" aria-invalid multiple options={services} defaultValue={["api"]} />
      </Field>
    </div>
  ),
}

const schema = z.object({
  country: z.string().min(1, "Choose a country."),
  services: z.array(z.string()).min(1, "Choose at least one service."),
})

type Values = z.infer<typeof schema>

function FormDemo() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { country: "", services: [] },
  })

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) => {
          toast.success("Saved", { description: JSON.stringify(values) })
        })}
        className="grid w-80 gap-5"
      >
        <FormField
          control={form.control}
          name="country"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Billing country</FormLabel>
              <FormControl>
                <Combobox
                  options={countries}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  placeholder="Choose a country"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="services"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Services</FormLabel>
              <FormControl>
                <Combobox
                  multiple
                  options={services}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  placeholder="Choose services"
                />
              </FormControl>
              <FormDescription>Each one is deployed to the region above.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Form>
  )
}

export const InForm: Story = { name: "In a Form", render: () => <FormDemo /> }
