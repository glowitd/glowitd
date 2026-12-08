import { Calendar, DatePicker, DateRangePicker, DateRangePickerPanel } from "@glowitd/ui"

// With no `today`, each control reads today in the browser after hydration,
// never during the prerender.
export default function DatesPage() {
  return (
    <main>
      <h1>Dates</h1>
      <Calendar aria-label="Inline calendar" />
      <Calendar aria-label="Range calendar" mode="range" numberOfMonths={2} />
      <Calendar aria-label="Calendar with today" today="2026-03-10" />
      <DatePicker aria-label="Due date" name="due" />
      <DateRangePicker aria-label="Created" name="created" presets={["today", "last-7-days", "this-month"]} />
      <DateRangePicker aria-label="Preset from the URL" preset="last-7-days" presets={["last-7-days"]} />
      <DateRangePickerPanel aria-label="Panel" presets={["today", "last-7-days", "this-month"]} />
    </main>
  )
}
