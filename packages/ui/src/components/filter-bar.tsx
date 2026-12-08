"use client"

import * as React from "react"
import { ListFilterIcon, PlusIcon, XIcon } from "lucide-react"

import {
  DATE_RANGE_PRESETS,
  isISODate,
  mergeDatePickerLabels,
  type DatePickerLabelsInput,
  type DateRangeValue,
  type ISODate,
} from "../lib/dates"
import {
  DATA_TABLE_FILTER_OPERATORS,
  describeFilter,
  fillLabel,
  mergeDataTableLabels,
  type DataTableFilter,
  type DataTableFilterField,
  type DataTableFilterOperator,
  type DataTableLabels,
  type DataTableLabelsInput,
} from "../lib/data-table-model"
import { cn } from "../lib/utils"
import { Button } from "./button"
import { Calendar } from "./calendar"
import { ComboboxList } from "./combobox-list"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./command"
import { DateRangePickerPanel } from "./date-picker"
import { Input } from "./input"
import { NumberInput } from "./number-input"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { SearchInput } from "./search-input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./sheet"
import { Spinner } from "./spinner"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

export type FilterBarProps = {
  /** What can be filtered on. `filterFieldsFor` builds them from a table's columns. */
  fields: DataTableFilterField[]
  /** The filters on now. Each shows as a chip. */
  filters: DataTableFilter[]
  /** Called with the whole new list when a filter is added, changed or removed. */
  onFiltersChange: (filters: DataTableFilter[]) => void
  /** The search text. The search box shows when `onQueryChange` is passed. */
  q?: string
  onQueryChange?: (q: string) => void
  /** A change is loading: the bar shows a spinner and is `aria-busy`. */
  isPending?: boolean
  /** A BCP 47 locale for numbers and dates on the chips and in the calendars. Default `"en-US"`. */
  locale?: string
  /**
   * The IANA zone that decides which day is today, for date presets and the
   * calendars. Default `"UTC"`, as `parseDataTableSearchParams`.
   */
  timeZone?: string
  /** Replaces any built-in string. See `DATA_TABLE_LABELS`. */
  labels?: DataTableLabelsInput
  /** Replaces the calendars' strings and the date preset names. See `DATE_PICKER_LABELS`. */
  dateLabels?: DatePickerLabelsInput
  /** Content at the end of the bar, such as a sort menu for a grid of cards. */
  actions?: React.ReactNode
  className?: string
}

type Context = {
  labels: DataTableLabels
  locale: string
  timeZone: string
  dateLabels?: DatePickerLabelsInput
  presetLabels: Record<string, string>
}

/* ------------------------------------------------------------------ draft */

/**
 * A filter while it is edited: every control's raw value, so a half-typed
 * number or an empty list can sit in the editor without being a filter yet.
 */
type Draft = {
  operator: DataTableFilterOperator
  text: string
  low: number | null
  high: number | null
  values: string[]
  bool: boolean
  day: ISODate
  range?: DateRangeValue
  preset?: string
}

function toDraft(field: DataTableFilterField, filter: DataTableFilter | undefined): Draft {
  const draft: Draft = {
    operator: filter?.operator ?? DATA_TABLE_FILTER_OPERATORS[field.type][0]!,
    text: "",
    low: null,
    high: null,
    values: [],
    bool: true,
    day: "",
  }
  if (!filter) return draft
  switch (filter.type) {
    case "text":
      if (filter.operator !== "is-empty") draft.text = filter.value
      break
    case "number":
      if (filter.operator === "between") {
        draft.low = filter.value[0]
        draft.high = filter.value[1]
      } else {
        draft.low = filter.value
      }
      break
    case "enum":
      draft.values = filter.value
      break
    case "boolean":
      draft.bool = filter.value
      break
    case "date":
      if (filter.operator === "between") {
        draft.range = filter.value
        draft.preset = filter.preset
      } else {
        draft.day = filter.value
      }
      break
  }
  return draft
}

/** The draft as a filter, or `undefined` while it is incomplete. */
function fromDraft(field: DataTableFilterField, draft: Draft): DataTableFilter | undefined {
  const column = field.id
  const { operator } = draft
  switch (field.type) {
    case "text":
      if (operator === "is-empty") return { column, type: "text", operator }
      return draft.text.trim() === ""
        ? undefined
        : { column, type: "text", operator: operator as "contains" | "is" | "starts-with", value: draft.text }
    case "number": {
      const { low, high } = draft
      if (low === null) return undefined
      if (operator !== "between") {
        return { column, type: "number", operator: operator as "eq" | "neq" | "lt" | "gt", value: low }
      }
      if (high === null) return undefined
      return { column, type: "number", operator: "between", value: low <= high ? [low, high] : [high, low] }
    }
    case "enum":
      return draft.values.length
        ? { column, type: "enum", operator: operator as "any-of" | "none-of", value: draft.values }
        : undefined
    case "boolean":
      return { column, type: "boolean", operator: "is", value: draft.bool }
    case "date":
      if (operator === "between") {
        return draft.range
          ? { column, type: "date", operator: "between", value: draft.range, preset: draft.preset }
          : undefined
      }
      return isISODate(draft.day)
        ? { column, type: "date", operator: operator as "before" | "after", value: draft.day }
        : undefined
  }
}

/* ----------------------------------------------------------------- editor */

/** One field's operator and value control, as the "+ Filter" popover and a chip's popover show it. */
function FilterEditor({
  field,
  initial,
  onApply,
  context,
}: {
  field: DataTableFilterField
  initial?: DataTableFilter
  onApply: (filter: DataTableFilter) => void
  context: Context
}) {
  const { labels, locale, timeZone } = context
  const [draft, setDraft] = React.useState(() => toDraft(field, initial))
  const [query, setQuery] = React.useState("")
  const titleId = React.useId()
  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }))
  const ready = fromDraft(field, draft)
  const operators = DATA_TABLE_FILTER_OPERATORS[field.type]

  const setOperator = (operator: DataTableFilterOperator) => {
    // Moving between one day and a range keeps the day the person had.
    if (field.type === "date") {
      if (operator === "between" && draft.operator !== "between" && draft.day) {
        set({ operator, range: { from: draft.day, to: draft.day }, preset: undefined })
        return
      }
      if (operator !== "between" && draft.operator === "between" && draft.range) {
        set({ operator, day: draft.range.from })
        return
      }
    }
    set({ operator })
  }

  let control: React.ReactNode = null
  // Dates apply the moment a day or a range is chosen; the rest wait for Apply.
  let applies = true
  switch (field.type) {
    case "text":
      control =
        draft.operator === "is-empty" ? null : (
          <Input
            autoFocus
            aria-label={field.label}
            value={draft.text}
            onChange={(event) => set({ text: event.target.value })}
            className="h-8"
          />
        )
      break
    case "number": {
      // Typed and shown as the column formats it: a percent column takes "25" for 0.25.
      const number = {
        size: "sm" as const,
        valueType: field.valueType,
        currency: field.currency,
        format: field.format,
        locale,
      }
      control =
        draft.operator === "between" ? (
          <div className="flex items-center gap-2">
            <NumberInput
              {...number}
              autoFocus
              // Two fields share the row, so neither has room for buttons.
              buttons={false}
              aria-label={labels.from}
              placeholder={labels.from}
              value={draft.low}
              onValueChange={(low) => set({ low })}
            />
            <span aria-hidden className="text-muted-foreground">
              –
            </span>
            <NumberInput
              {...number}
              buttons={false}
              aria-label={labels.to}
              placeholder={labels.to}
              value={draft.high}
              onValueChange={(high) => set({ high })}
            />
          </div>
        ) : (
          <NumberInput
            {...number}
            autoFocus
            aria-label={field.label}
            value={draft.low}
            onValueChange={(low) => set({ low })}
          />
        )
      break
    }
    case "enum":
      // Inline, not a `Combobox`: a Combobox is a popover of its own, and a
      // popover inside this one costs a click and a second focus trap.
      control = (
        <ComboboxList
          autoFocus
          className="rounded-md border border-input"
          listClassName="max-h-56"
          options={field.options ?? []}
          values={draft.values}
          onSelect={(value) =>
            set({
              values: draft.values.includes(value)
                ? draft.values.filter((v) => v !== value)
                : [...draft.values, value],
            })
          }
          query={query}
          onQueryChange={(next) => {
            setQuery(next)
            field.onSearchChange?.(next)
          }}
          manualFilter={Boolean(field.onSearchChange)}
          loading={field.loading}
          loadingText={labels.loadingOptions}
          searchPlaceholder={fillLabel(labels.searchOptions, { field: field.label }, locale)}
          emptyText={labels.noOptions}
        />
      )
      break
    case "boolean":
      control = (
        <Select value={String(draft.bool)} onValueChange={(value) => set({ bool: value === "true" })}>
          <SelectTrigger autoFocus size="sm" aria-label={field.label} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="true">{labels.yes}</SelectItem>
            <SelectItem value="false">{labels.no}</SelectItem>
          </SelectContent>
        </Select>
      )
      break
    case "date":
      applies = false
      control =
        draft.operator === "between" ? (
          <DateRangePickerPanel
            autoFocus
            aria-label={field.label}
            locale={locale}
            timeZone={timeZone}
            labels={context.dateLabels}
            presets={field.presets ?? [...DATE_RANGE_PRESETS]}
            value={draft.range}
            preset={draft.preset}
            className="-mx-3 -mb-3 border-t"
            onValueChange={(range, { preset }) => {
              if (range) onApply({ column: field.id, type: "date", operator: "between", value: range, preset })
            }}
          />
        ) : (
          <Calendar
            mode="single"
            autoFocus
            aria-label={field.label}
            locale={locale}
            timeZone={timeZone}
            labels={context.dateLabels}
            value={draft.day}
            className="-mx-3 -mb-3 border-t"
            onValueChange={(day) => {
              if (day)
                onApply({ column: field.id, type: "date", operator: draft.operator as "before" | "after", value: day })
            }}
          />
        )
      break
  }

  return (
    <form
      aria-labelledby={titleId}
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (applies && ready) onApply(ready)
      }}
    >
      <p id={titleId} className="text-sm font-medium">
        {field.label}
      </p>
      {operators.length > 1 ? (
        <Select value={draft.operator} onValueChange={(value) => setOperator(value as DataTableFilterOperator)}>
          <SelectTrigger size="sm" aria-label={labels.operator} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {operators.map((operator) => (
              <SelectItem key={operator} value={operator}>
                {labels.operators[operator]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
      {control}
      {applies ? (
        <Button type="submit" size="sm" disabled={!ready}>
          {labels.apply}
        </Button>
      ) : null}
    </form>
  )
}

/** How wide a field's editor is: a range picker needs room for two months and the presets. */
function editorClass(field: DataTableFilterField | null) {
  if (!field) return "w-60 p-0"
  return cn("p-3", field.type === "date" ? "w-auto" : "w-72")
}

/* ------------------------------------------------------------------ chips */

function FilterChip({
  filter,
  field,
  onChange,
  onRemove,
  context,
}: {
  filter: DataTableFilter
  field: DataTableFilterField | undefined
  onChange: (filter: DataTableFilter) => void
  onRemove: () => void
  context: Context
}) {
  const [open, setOpen] = React.useState(false)
  const { labels, locale, presetLabels } = context
  const text = describeFilter(filter, field, { labels, locale, presetLabels })
  const summary = [text.field, text.operator, text.value].filter(Boolean).join(" ")

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div
        data-slot="filter-chip"
        className="inline-flex h-8 max-w-full min-w-0 items-center rounded-md border border-input bg-background text-sm shadow-xs"
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            // A filter on a field the bar does not offer can be removed, not edited.
            disabled={!field}
            className="flex h-full min-w-0 items-center gap-1 rounded-l-md px-2.5 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none"
          >
            <span className="shrink-0 font-medium">{text.field}</span>{" "}
            <span className="shrink-0 text-muted-foreground">{text.operator}</span>
            {text.value ? (
              <>
                {" "}
                <span className="max-w-48 truncate">{text.value}</span>
              </>
            ) : null}
          </button>
        </PopoverTrigger>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={fillLabel(labels.removeFilter, { filter: summary }, locale)}
              onClick={onRemove}
              className="flex h-full shrink-0 items-center rounded-r-md border-l border-input px-1.5 text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <XIcon aria-hidden className="size-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent>{fillLabel(labels.removeFilter, { filter: summary }, locale)}</TooltipContent>
        </Tooltip>
      </div>
      {field ? (
        <PopoverContent align="start" aria-label={field.label} className={editorClass(field)}>
          <FilterEditor
            field={field}
            initial={filter}
            context={context}
            onApply={(next) => {
              onChange(next)
              setOpen(false)
            }}
          />
        </PopoverContent>
      ) : null}
    </Popover>
  )
}

/** "+ Filter": a list of the fields, then the chosen field's editor in the same popover. */
function AddFilter({
  fields,
  onAdd,
  context,
}: {
  fields: DataTableFilterField[]
  onAdd: (filter: DataTableFilter) => void
  context: Context
}) {
  const [open, setOpen] = React.useState(false)
  const [field, setField] = React.useState<DataTableFilterField | null>(null)
  const { labels } = context

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setField(null)
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="border-dashed">
          <PlusIcon aria-hidden /> {labels.addFilter}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label={field?.label ?? labels.addFilter} className={editorClass(field)}>
        {field ? (
          <FilterEditor
            key={field.id}
            field={field}
            context={context}
            onApply={(filter) => {
              onAdd(filter)
              setOpen(false)
              setField(null)
            }}
          />
        ) : (
          <Command label={labels.filterFields}>
            <CommandInput placeholder={labels.filterFields} />
            <CommandList>
              <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
                {labels.noFields}
              </CommandEmpty>
              <CommandGroup>
                {fields.map((item) => (
                  <CommandItem key={item.id} value={item.id} keywords={[item.label]} onSelect={() => setField(item)}>
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        )}
      </PopoverContent>
    </Popover>
  )
}

/* -------------------------------------------------------------------- bar */

/**
 * Search and filters above any list: a table, a grid of cards, an activity
 * feed. It shows a search box, one chip per filter ("Status is any of
 * Running, Failed": click to edit, × to remove), "+ Filter" and "Clear all".
 * Below `md` the chips move into a sheet behind a "Filters (N)" button.
 *
 * The bar holds no state: pass `filters` and `onFiltersChange`, and `q` and
 * `onQueryChange` for the search box. `useFilterState` keeps them in the URL;
 * for state in memory, use `useState`:
 *
 * ```tsx
 * "use client"
 * import { useState } from "react"
 * import { FilterBar, type DataTableFilter, type DataTableFilterField } from "@glowitd/ui"
 *
 * const fields: DataTableFilterField[] = [
 *   { id: "name", label: "Name", type: "text" },
 *   {
 *     id: "status",
 *     label: "Status",
 *     type: "enum",
 *     options: [
 *       { value: "ready", label: "Ready" },
 *       { value: "failed", label: "Failed" },
 *     ],
 *   },
 *   { id: "created", label: "Created", type: "date" },
 * ]
 *
 * export function ProjectFilters() {
 *   const [filters, setFilters] = useState<DataTableFilter[]>([])
 *   const [q, setQ] = useState("")
 *   return <FilterBar fields={fields} filters={filters} onFiltersChange={setFilters} q={q} onQueryChange={setQ} />
 * }
 * ```
 *
 * Each field's `type` sets its operators and control: `text` an input,
 * `number` an input (two for `between`), `enum` a list with check marks,
 * `date` a range calendar with presets (one day for `before` and `after`),
 * `boolean` yes or no. Adding a filter with the column and operator of one
 * already on replaces it.
 *
 * The bar filters nothing itself: apply `filters` and `q` to your list, or
 * on the server. `DataTable` applies them for you in client mode.
 */
function FilterBar({
  fields,
  filters,
  onFiltersChange,
  q,
  onQueryChange,
  isPending = false,
  locale = "en-US",
  timeZone = "UTC",
  labels: labelsInput,
  dateLabels,
  actions,
  className,
}: FilterBarProps) {
  const labels = React.useMemo(() => mergeDataTableLabels(labelsInput), [labelsInput])
  const context = React.useMemo<Context>(
    () => ({
      labels,
      locale,
      timeZone,
      dateLabels,
      presetLabels: mergeDatePickerLabels(dateLabels).presets,
    }),
    [labels, locale, timeZone, dateLabels]
  )

  const sameSlot = (a: DataTableFilter, b: DataTableFilter) => a.column === b.column && a.operator === b.operator
  const add = (filter: DataTableFilter) => {
    const index = filters.findIndex((current) => sameSlot(current, filter))
    onFiltersChange(index === -1 ? [...filters, filter] : filters.map((f, i) => (i === index ? filter : f)))
  }
  const change = (index: number, filter: DataTableFilter) =>
    onFiltersChange(
      filters
        .map((current, i) => (i === index ? filter : current))
        // An edit that moved onto another filter's column and operator replaces it.
        .filter((current, i) => i === index || !sameSlot(current, filter))
    )
  const remove = (index: number) => onFiltersChange(filters.filter((_, i) => i !== index))

  const byId = new Map(fields.map((field) => [field.id, field]))
  const controls = (
    <>
      {filters.map((filter, index) => (
        <FilterChip
          key={`${filter.column}.${filter.operator}`}
          filter={filter}
          field={byId.get(filter.column)}
          onChange={(next) => change(index, next)}
          onRemove={() => remove(index)}
          context={context}
        />
      ))}
      {fields.length ? <AddFilter fields={fields} onAdd={add} context={context} /> : null}
      {filters.length ? (
        <Button variant="ghost" size="sm" onClick={() => onFiltersChange([])}>
          {labels.clearAll}
        </Button>
      ) : null}
    </>
  )
  const showFilters = fields.length > 0 || filters.length > 0
  const sheetTitle = filters.length ? fillLabel(labels.filtersCount, { count: filters.length }, locale) : labels.filters

  return (
    <div
      data-slot="filter-bar"
      role="group"
      aria-label={labels.filters}
      aria-busy={isPending || undefined}
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {onQueryChange ? (
        <SearchInput
          aria-label={labels.search}
          placeholder={labels.searchPlaceholder}
          value={q ?? ""}
          onValueChange={onQueryChange}
          // At least 10rem, so the actions wrap to a line of their own before the box gets too narrow to use.
          groupClassName="h-8 min-w-40 flex-1 md:w-64 md:flex-none"
        />
      ) : null}
      {showFilters ? (
        <>
          {/* Below md, the chips wait in a sheet. */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="md:hidden">
                <ListFilterIcon aria-hidden /> {sheetTitle}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" aria-describedby={undefined} className="max-h-[85svh] overflow-y-auto">
              <SheetHeader>
                <SheetTitle>{sheetTitle}</SheetTitle>
              </SheetHeader>
              <div className="flex flex-wrap items-center gap-2 px-4 pb-6">{controls}</div>
            </SheetContent>
          </Sheet>
          <div className="hidden md:contents">{controls}</div>
        </>
      ) : null}
      {isPending ? <Spinner label={labels.loading} /> : null}
      {actions ? <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{actions}</div> : null}
    </div>
  )
}

export { FilterBar }
