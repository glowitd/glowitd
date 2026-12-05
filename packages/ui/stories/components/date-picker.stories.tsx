import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "../../src/components/button"
import { Calendar } from "../../src/components/calendar"
import { DatePicker, DateRangePicker, DateRangePickerPanel } from "../../src/components/date-picker"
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
import {
  formatDate,
  formatDateRange,
  isISODate,
  type DateRangePreset,
  type DateRangeValue,
} from "../../src/lib/dates"

const meta: Meta = { title: "Components/DatePicker", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/**
 * Every story pins today to Saturday 5 December 2026, so the ringed day and
 * the presets do not move between snapshots.
 */
const TODAY = "2026-12-05"

const PRESETS: DateRangePreset[] = [
  "today",
  "yesterday",
  "last-7-days",
  "last-30-days",
  "last-90-days",
  "this-week",
  "last-week",
  "this-month",
  "last-month",
  "this-quarter",
  "this-year",
  "last-year",
]

/** A 390 px phone, the width the docs are checked at. */
const PHONE = {
  viewport: {
    viewports: { phone390: { name: "Phone (390 px)", styles: { width: "390px", height: "844px" } } },
    defaultViewport: "phone390",
  },
}

function Labelled({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="grid w-72 gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

function Readout(props: React.ComponentProps<"p">) {
  return <p className="font-mono text-xs text-muted-foreground" {...props} />
}

/* ---------------------------------------------------------------- Calendar */

function SingleCalendarDemo() {
  const [day, setDay] = React.useState("2026-12-09")
  return (
    <div className="grid gap-3">
      <Calendar today={TODAY} value={day} onValueChange={setDay} aria-label="Due date" className="rounded-lg border" />
      <Readout>value: {JSON.stringify(day)}</Readout>
    </div>
  )
}

/** `Calendar` on its own: one day, today ringed. */
export const CalendarSingle: Story = { render: () => <SingleCalendarDemo /> }

function RangeCalendarDemo() {
  const [range, setRange] = React.useState<DateRangeValue | undefined>({ from: "2026-11-24", to: "2026-12-03" })
  return (
    <div className="grid gap-3">
      <Calendar
        mode="range"
        today={TODAY}
        numberOfMonths={2}
        value={range}
        onValueChange={setRange}
        aria-label="Stay"
        className="rounded-lg border"
      />
      <Readout>value: {JSON.stringify(range)}</Readout>
    </div>
  )
}

/** `mode="range"` over two months. The first click is not reported; the second completes the range. */
export const CalendarRange: Story = { render: () => <RangeCalendarDemo /> }

/** `captionLayout="dropdown"`, for a far-off date such as a date of birth. */
export const DropdownCaption: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <Calendar
        today={TODAY}
        captionLayout="dropdown"
        min="1920-01-01"
        max={TODAY}
        defaultValue="1988-04-17"
        aria-label="Date of birth"
        className="rounded-lg border"
      />
      <Labelled id="dob" label="Date of birth">
        <DatePicker id="dob" today={TODAY} captionLayout="dropdown" min="1920-01-01" max={TODAY} defaultValue="1988-04-17" />
      </Labelled>
    </div>
  ),
}

/**
 * `min` and `max` stop the months and the days; `disabledDaysOfWeek` and
 * `disabledDates` disable single days. A range cannot span a disabled day.
 */
export const LimitsAndDisabledDays: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <div className="grid gap-2">
        <p className="text-sm font-medium">Weekdays from 1 to 23 December, not the 8th</p>
        <Calendar
          today={TODAY}
          min="2026-12-01"
          max="2026-12-23"
          disabledDaysOfWeek={[0, 6]}
          disabledDates={["2026-12-08"]}
          aria-label="Delivery day"
          className="rounded-lg border"
        />
      </div>
      <div className="grid gap-2">
        <p className="text-sm font-medium">A range that cannot cross 24 to 26 December</p>
        <Calendar
          mode="range"
          today={TODAY}
          disabledDates={["2026-12-24", "2026-12-25", "2026-12-26"]}
          aria-label="Leave"
          className="rounded-lg border"
        />
      </div>
    </div>
  ),
}

/* -------------------------------------------------------------- DatePicker */

/** The field, beside the sizes it shares with `Combobox` and `SelectTrigger`. */
export const DatePickerField: Story = {
  render: () => (
    <div className="grid gap-6">
      <Labelled id="due" label="Due date">
        <DatePicker id="due" today={TODAY} />
      </Labelled>
      <Labelled id="due-set" label="Due date (set)">
        <DatePicker id="due-set" today={TODAY} defaultValue="2026-12-18" />
      </Labelled>
      <Labelled id="due-sm" label='size="sm"'>
        <DatePicker id="due-sm" size="sm" today={TODAY} defaultValue="2026-12-18" />
      </Labelled>
    </div>
  ),
}

function ClearableDemo() {
  const [due, setDue] = React.useState("2026-12-18")
  const [range, setRange] = React.useState<DateRangeValue | undefined>({ from: "2026-12-01", to: "2026-12-07" })
  return (
    <div className="grid gap-6">
      <Labelled id="clear-due" label="Due date">
        <DatePicker id="clear-due" today={TODAY} clearable value={due} onValueChange={setDue} />
        <Readout>value: {JSON.stringify(due)}</Readout>
      </Labelled>
      <Labelled id="clear-range" label="Period">
        <DateRangePicker id="clear-range" today={TODAY} clearable value={range} onValueChange={setRange} />
        <Readout>value: {JSON.stringify(range)}</Readout>
      </Labelled>
    </div>
  )
}

/** `clearable`: a "Clear date" button inside the trigger. It reports `""`, or `undefined` for a range. */
export const Clearable: Story = { render: () => <ClearableDemo /> }

/** Invalid draws the error border, as `Combobox` does; disabled dims the field and stops it opening. */
export const InvalidAndDisabled: Story = {
  render: () => (
    <div className="grid gap-6">
      <Labelled id="bad-due" label="Due date (invalid)">
        <DatePicker id="bad-due" today={TODAY} aria-invalid />
      </Labelled>
      <Labelled id="bad-range" label="Period (invalid)">
        <DateRangePicker id="bad-range" today={TODAY} aria-invalid defaultValue={{ from: "2026-12-01", to: "2026-12-07" }} />
      </Labelled>
      <Labelled id="off-due" label="Due date (disabled)">
        <DatePicker id="off-due" today={TODAY} disabled defaultValue="2026-12-18" clearable />
      </Labelled>
      <Labelled id="off-range" label="Period (disabled)">
        <DateRangePicker id="off-range" today={TODAY} disabled />
      </Labelled>
    </div>
  ),
}

/* ------------------------------------------------------------------- forms */

const schema = z.object({
  due: z.string().refine(isISODate, "Pick a due date."),
})

type Values = z.infer<typeof schema>

function FormDemo() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { due: "" } })

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) => toast.success(`Due ${formatDate(values.due)}`))}
        className="grid w-72 gap-4"
      >
        <FormField
          control={form.control}
          name="due"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Due date</FormLabel>
              <FormControl>
                <DatePicker
                  today={TODAY}
                  min={TODAY}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                />
              </FormControl>
              <FormDescription>The invoice is sent on this day.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Schedule</Button>
      </form>
    </Form>
  )
}

/** Inside `FormControl`: submit empty to see the error wired to the trigger. */
export const InForm: Story = { render: () => <FormDemo /> }

type ReportState = {
  values?: { due?: string; createdFrom?: string; createdTo?: string }
  errors?: { due?: string; created?: string }
  sent?: string
}

/** Stands in for a Server Action: it reads the hidden inputs from `FormData`. */
async function scheduleReport(_previous: ReportState, formData: FormData): Promise<ReportState> {
  const values = {
    due: String(formData.get("due") ?? ""),
    createdFrom: String(formData.get("createdFrom") ?? ""),
    createdTo: String(formData.get("createdTo") ?? ""),
  }
  await new Promise((resolve) => setTimeout(resolve, 400))
  const errors: ReportState["errors"] = {}
  if (!isISODate(values.due)) errors.due = "Pick a day to send the report."
  if (!isISODate(values.createdFrom) || !isISODate(values.createdTo)) errors.created = "Pick the period to report on."
  if (errors.due || errors.created) return { values, errors }
  return {
    sent: `Report on ${formatDateRange({ from: values.createdFrom, to: values.createdTo })}, sent ${formatDate(values.due)}.`,
  }
}

function FieldDemo() {
  const [state, action, pending] = React.useActionState(scheduleReport, {})

  return (
    <form action={action} className="grid w-72 gap-6">
      <Field>
        <FieldLabel>Period</FieldLabel>
        <FieldControl>
          <DateRangePicker
            name="created"
            today={TODAY}
            presets={["last-7-days", "last-30-days", "this-month", "last-month"]}
            defaultValue={
              state.values?.createdFrom && state.values.createdTo
                ? { from: state.values.createdFrom, to: state.values.createdTo }
                : undefined
            }
          />
        </FieldControl>
        <FieldDescription>Posts as createdFrom and createdTo.</FieldDescription>
        <FieldError>{state.errors?.created}</FieldError>
      </Field>
      <Field>
        <FieldLabel>Send on</FieldLabel>
        <FieldControl>
          <DatePicker name="due" today={TODAY} min={TODAY} defaultValue={state.values?.due} />
        </FieldControl>
        <FieldError>{state.errors?.due}</FieldError>
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "Scheduling…" : "Schedule report"}
      </Button>
      {state.sent ? <p className="text-sm text-success">{state.sent}</p> : null}
    </form>
  )
}

/** Inside `FieldControl`, posting to a Server Action through the hidden inputs. */
export const InFieldWithServerAction: Story = { render: () => <FieldDemo /> }

/* --------------------------------------------------------- DateRangePicker */

function PresetsDemo() {
  const [range, setRange] = React.useState<DateRangeValue | undefined>()
  const [preset, setPreset] = React.useState<string | undefined>("last-7-days")
  return (
    <div className="grid gap-6">
      <Labelled id="created" label="Created">
        <DateRangePicker
          id="created"
          today={TODAY}
          presets={PRESETS}
          preset={preset}
          value={range}
          onValueChange={(next, details) => {
            setRange(next)
            setPreset(details.preset)
          }}
          clearable
        />
      </Labelled>
      <Readout>
        value: {JSON.stringify(range) ?? "undefined"} · preset: {JSON.stringify(preset) ?? "undefined"}
      </Readout>
      <div className="w-fit rounded-lg border bg-popover text-popover-foreground shadow-md">
        <DateRangePickerPanel
          today={TODAY}
          presets={PRESETS}
          defaultValue={{ from: "2026-11-29", to: "2026-12-05" }}
          aria-label="Created"
        />
      </div>
    </div>
  )
}

/**
 * Presets beside two months. A preset reports its id, and the trigger shows
 * its label. The panel underneath is `DateRangePickerPanel`, as a filter puts
 * it in its own popover.
 */
export const RangeWithPresets: Story = { render: () => <PresetsDemo /> }

/** Below `md`: the presets become a row of buttons above one month. */
export const RangeWithPresetsPhone: Story = {
  parameters: PHONE,
  render: () => <PresetsDemo />,
}

/* ---------------------------------------------------------------- keyboard */

function KeysDemo() {
  const [seen, setSeen] = React.useState<string[]>([])
  return (
    // A stand-in for a data grid that moves cell focus on the arrow keys and
    // cancels an edit on Escape. Keys the calendar handles never reach it.
    <div
      className="grid w-72 gap-3"
      onKeyDown={(event) => setSeen((keys) => [...keys.slice(-5), event.key === " " ? "Space" : event.key])}
    >
      <Labelled id="keys-due" label="Due date">
        <DatePicker id="keys-due" today={TODAY} defaultValue="2026-12-09" />
      </Labelled>
      <Readout data-testid="keys-seen">reached the wrapper: {seen.join(", ") || "nothing yet"}</Readout>
    </div>
  )
}

/**
 * The calendar keeps its keys to itself, even through the popover's portal:
 * only Tab and a second Escape, pressed on the trigger, reach the wrapper.
 */
export const KeysStayInside: Story = { render: () => <KeysDemo /> }

/* ----------------------------------------------------------------- locales */

/** `locale="de"` starts the week on Monday; `locale="en-US"` on Sunday. */
export const Locales: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <div className="grid gap-3">
        <p className="text-sm font-medium">locale=&quot;de&quot;</p>
        <Calendar locale="de" today={TODAY} defaultValue="2026-12-18" aria-label="Fälligkeitsdatum" className="rounded-lg border" />
        <Labelled id="de-range" label="Zeitraum">
          <DateRangePicker
            id="de-range"
            locale="de"
            today={TODAY}
            defaultValue={{ from: "2026-12-01", to: "2026-12-07" }}
            labels={{ rangePlaceholder: "Zeitraum wählen", previousMonth: "Vorheriger Monat", nextMonth: "Nächster Monat" }}
          />
        </Labelled>
      </div>
      <div className="grid gap-3">
        <p className="text-sm font-medium">locale=&quot;en-US&quot;</p>
        <Calendar locale="en-US" today={TODAY} defaultValue="2026-12-18" aria-label="Due date" className="rounded-lg border" />
        <Labelled id="us-range" label="Period">
          <DateRangePicker id="us-range" locale="en-US" today={TODAY} defaultValue={{ from: "2026-12-01", to: "2026-12-07" }} />
        </Labelled>
      </div>
    </div>
  ),
}
