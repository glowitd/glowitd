"use client"

// PROTOTYPE (#97 step 1). Throwaway: never merged.

import * as React from "react"
import { CheckIcon, ListFilterIcon, PlusIcon, XIcon } from "lucide-react"

import { Button } from "../components/button"
import { Calendar } from "../components/calendar"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../components/command"
import { DateRangePickerPanel } from "../components/date-picker"
import { Input } from "../components/input"
import { Popover, PopoverContent, PopoverTrigger } from "../components/popover"
import { SearchInput } from "../components/search-input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../components/sheet"
import { Spinner } from "../components/spinner"
import { useIsMobile } from "../hooks/use-media-query"
import { DATE_PICKER_LABELS, DATE_RANGE_PRESETS, todayISO, type DateRangePreset } from "../lib/dates"
import { cn } from "../lib/utils"
import { describeFilter } from "./format"
import {
  mergeDataTableLabels,
  type DataTableLabels,
  type DataTableLabelsInput,
  type FilterField,
  type FilterType,
  type FilterValue,
} from "./types"

export type FilterBarProps = {
  fields: FilterField[]
  filters: FilterValue[]
  onFiltersChange: (filters: FilterValue[]) => void
  /** Show the search box. Pass `q` and `onQueryChange`. */
  q?: string
  onQueryChange?: (q: string) => void
  searchPlaceholder?: string
  /** Presets offered by `date` filters. Default: every built-in preset. */
  datePresets?: DateRangePreset[]
  locale?: string
  labels?: DataTableLabelsInput
  /** Content at the end of the bar: the table's column, density, view and export menus. */
  actions?: React.ReactNode
  className?: string
}

const OPERATORS: Record<FilterType, FilterValue["operator"][]> = {
  text: ["contains", "is", "starts-with", "is-empty"],
  number: ["eq", "neq", "lt", "gt", "between"],
  enum: ["any-of", "none-of"],
  date: ["between", "before", "after"],
  boolean: ["is"],
}

/** A blank filter for a field, used when "+ Filter" picks it. */
function blank(field: FilterField, today: string): FilterValue {
  switch (field.type) {
    case "text":
      return { column: field.id, type: "text", operator: "contains", value: "" }
    case "number":
      return { column: field.id, type: "number", operator: "eq", value: 0 }
    case "enum":
      return { column: field.id, type: "enum", operator: "any-of", value: [] }
    case "boolean":
      return { column: field.id, type: "boolean", operator: "is", value: true }
    case "date":
      return { column: field.id, type: "date", operator: "between", value: { from: today, to: today } }
  }
}

/** Is a draft complete enough to apply? */
function ready(filter: FilterValue): boolean {
  if (filter.type === "text") return filter.operator === "is-empty" || filter.value.trim() !== ""
  if (filter.type === "enum") return filter.value.length > 0
  if (filter.type === "number") return Array.isArray(filter.value) ? filter.value.every(Number.isFinite) : Number.isFinite(filter.value)
  return true
}

/* ------------------------------------------------------------- the editor */

function FilterEditor({
  field,
  initial,
  onApply,
  labels,
  locale,
  datePresets,
}: {
  field: FilterField
  initial: FilterValue
  onApply: (filter: FilterValue) => void
  labels: DataTableLabels
  locale: string
  datePresets: DateRangePreset[]
}) {
  const [draft, setDraft] = React.useState<FilterValue>(initial)
  const id = React.useId()

  const setOperator = (operator: string) => {
    // Changing between single and range shapes resets the value.
    if (draft.type === "number") {
      const n = Array.isArray(draft.value) ? draft.value[0] : draft.value
      setDraft(
        operator === "between"
          ? { ...draft, operator: "between", value: [n, n] }
          : ({ ...draft, operator, value: n } as FilterValue)
      )
    } else if (draft.type === "date") {
      const day = draft.operator === "between" ? draft.value.from : draft.value
      setDraft(
        operator === "between"
          ? { column: draft.column, type: "date", operator: "between", value: { from: day, to: day } }
          : { column: draft.column, type: "date", operator: operator as "before", value: day }
      )
    } else {
      setDraft({ ...draft, operator } as FilterValue)
    }
  }

  const operatorSelect =
    OPERATORS[field.type].length > 1 ? (
      <Select value={draft.operator} onValueChange={setOperator}>
        <SelectTrigger size="sm" aria-label={`${field.label}: operator`} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {OPERATORS[field.type].map((op) => (
            <SelectItem key={op} value={op}>
              {labels.operators[op as keyof DataTableLabels["operators"]]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ) : null

  let control: React.ReactNode = null
  let applies = true
  switch (draft.type) {
    case "text":
      control =
        draft.operator === "is-empty" ? null : (
          <Input
            autoFocus
            aria-label={field.label}
            value={draft.value}
            onChange={(e) => setDraft({ ...draft, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && ready(draft)) onApply(draft)
            }}
          />
        )
      break
    case "number":
      control =
        draft.operator === "between" ? (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              aria-label={`${field.label}: from`}
              value={draft.value[0]}
              onChange={(e) => setDraft({ ...draft, value: [e.target.valueAsNumber, draft.value[1]] })}
            />
            <span className="text-muted-foreground">–</span>
            <Input
              type="number"
              aria-label={`${field.label}: to`}
              value={draft.value[1]}
              onChange={(e) => setDraft({ ...draft, value: [draft.value[0], e.target.valueAsNumber] })}
            />
          </div>
        ) : (
          <Input
            type="number"
            autoFocus
            aria-label={field.label}
            value={Number.isFinite(draft.value) ? draft.value : ""}
            onChange={(e) => setDraft({ ...draft, value: e.target.valueAsNumber } as FilterValue)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && ready(draft)) onApply(draft)
            }}
          />
        )
      break
    case "boolean":
      control = (
        <Select value={String(draft.value)} onValueChange={(v) => setDraft({ ...draft, value: v === "true" })}>
          <SelectTrigger size="sm" aria-label={field.label} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="true">{labels.yes}</SelectItem>
            <SelectItem value="false">{labels.no}</SelectItem>
          </SelectContent>
        </Select>
      )
      break
    case "enum": {
      // An inline list, not a `Combobox`: a Combobox is its own popover, and
      // a second popover inside this one is one click too many.
      const chosen = new Set(draft.value)
      control = (
        <Command shouldFilter={!field.onSearchChange} className="rounded-md border">
          <CommandInput placeholder={`${field.label}…`} onValueChange={field.onSearchChange} />
          <CommandList className="max-h-56">
            {field.loading ? (
              <div className="text-muted-foreground flex items-center gap-2 px-3 py-2 text-sm">
                <Spinner className="size-4" /> Loading…
              </div>
            ) : null}
            <CommandEmpty>No results.</CommandEmpty>
            <CommandGroup>
              {(field.options ?? []).map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    const next = new Set(chosen)
                    if (next.has(option.value)) next.delete(option.value)
                    else next.add(option.value)
                    setDraft({ ...draft, value: [...next] })
                  }}
                  aria-selected={chosen.has(option.value)}
                >
                  <CheckIcon className={cn("size-4", chosen.has(option.value) ? "opacity-100" : "opacity-0")} />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      )
      break
    }
    case "date":
      if (draft.operator === "between") {
        // A range applies itself once complete, as DateRangePicker reports it.
        applies = false
        control = (
          <DateRangePickerPanel
            autoFocus
            locale={locale}
            presets={datePresets}
            value={draft.value}
            preset={draft.preset}
            aria-label={field.label}
            onValueChange={(range, { preset }) => {
              if (!range) return
              onApply({ column: draft.column, type: "date", operator: "between", value: range, preset })
            }}
          />
        )
      } else {
        applies = false
        control = (
          <Calendar
            mode="single"
            autoFocus
            locale={locale}
            value={draft.value}
            aria-label={field.label}
            onValueChange={(day) => {
              if (day) onApply({ column: draft.column, type: "date", operator: draft.operator as "before", value: day })
            }}
          />
        )
      }
      break
  }

  return (
    <div className="flex flex-col gap-2" aria-labelledby={`${id}-title`} role="group">
      <p id={`${id}-title`} className="text-sm font-medium">
        {field.label}
      </p>
      {operatorSelect}
      {control}
      {applies ? (
        <Button size="sm" disabled={!ready(draft)} onClick={() => onApply(draft)}>
          {labels.apply}
        </Button>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------- the chips */

function FilterChip({
  filter,
  field,
  onChange,
  onRemove,
  labels,
  locale,
  datePresets,
}: {
  filter: FilterValue
  field: FilterField | undefined
  onChange: (f: FilterValue) => void
  onRemove: () => void
  labels: DataTableLabels
  locale: string
  datePresets: DateRangePreset[]
}) {
  const [open, setOpen] = React.useState(false)
  const text = describeFilter(filter, field, labels, locale, (id) =>
    (DATE_PICKER_LABELS.presets as Record<string, string>)[id] ??
    datePresets.map((p) => (typeof p === "object" && p.id === id ? p.label : undefined)).find(Boolean)
  )
  const summary = `${text.field} ${text.operator} ${text.value}`.trim()
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="border-input bg-background inline-flex h-8 max-w-full items-center rounded-md border text-sm shadow-xs">
        <PopoverTrigger asChild>
          <button
            type="button"
            className="hover:bg-accent focus-visible:ring-ring/50 flex h-full min-w-0 items-center gap-1 rounded-l-md px-2.5 outline-none focus-visible:ring-[3px]"
          >
            <span className="font-medium">{text.field}</span>
            <span className="text-muted-foreground">{text.operator}</span>
            {text.value ? <span className="truncate">{text.value}</span> : null}
          </button>
        </PopoverTrigger>
        <button
          type="button"
          aria-label={labels.removeFilter(summary)}
          onClick={onRemove}
          className="hover:bg-accent text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 flex h-full items-center rounded-r-md border-l px-1.5 outline-none focus-visible:ring-[3px]"
        >
          <XIcon className="size-3.5" />
        </button>
      </div>
      <PopoverContent align="start" className="w-auto min-w-64">
        {field ? (
          <FilterEditor
            field={field}
            initial={filter}
            labels={labels}
            locale={locale}
            datePresets={datePresets}
            onApply={(f) => {
              onChange(f)
              setOpen(false)
            }}
          />
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

/** "+ Filter": a `Command` list of fields, then that field's editor in the same popover. */
function AddFilter({
  fields,
  onAdd,
  labels,
  locale,
  datePresets,
}: {
  fields: FilterField[]
  onAdd: (f: FilterValue) => void
  labels: DataTableLabels
  locale: string
  datePresets: DateRangePreset[]
}) {
  const [open, setOpen] = React.useState(false)
  const [field, setField] = React.useState<FilterField | null>(null)
  const today = React.useMemo(() => todayISO(), [])
  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) setField(null)
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="border-dashed">
          <PlusIcon /> {labels.addFilter}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className={cn("p-0", field ? "w-auto min-w-64 p-4" : "w-56")}>
        {field ? (
          <FilterEditor
            field={field}
            initial={blank(field, today)}
            labels={labels}
            locale={locale}
            datePresets={datePresets}
            onApply={(f) => {
              onAdd(f)
              setOpen(false)
              setField(null)
            }}
          />
        ) : (
          <Command>
            <CommandInput placeholder={`${labels.addFilter}…`} />
            <CommandList>
              <CommandEmpty>No results.</CommandEmpty>
              <CommandGroup>
                {fields.map((f) => (
                  <CommandItem key={f.id} value={f.label} onSelect={() => setField(f)}>
                    {f.label}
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

/* ---------------------------------------------------------------- the bar */

/**
 * Search, one chip per active filter, "+ Filter" and "Clear all", above any
 * list. On small screens the chips collapse into a "Filters (n)" button that
 * opens a sheet.
 */
export function FilterBar({
  fields,
  filters,
  onFiltersChange,
  q,
  onQueryChange,
  searchPlaceholder,
  datePresets = [...DATE_RANGE_PRESETS],
  locale = "en-US",
  labels: labelsInput,
  actions,
  className,
}: FilterBarProps) {
  const labels = React.useMemo(() => mergeDataTableLabels(labelsInput), [labelsInput])
  const isMobile = useIsMobile()

  // One filter per column and operator: adding "Status is any of" twice merges.
  const add = (f: FilterValue) =>
    onFiltersChange([...filters.filter((x) => !(x.column === f.column && x.operator === f.operator)), f])
  const replace = (i: number, f: FilterValue) => onFiltersChange(filters.map((x, j) => (j === i ? f : x)))
  const remove = (i: number) => onFiltersChange(filters.filter((_, j) => j !== i))

  const chips = filters.map((filter, i) => (
    <FilterChip
      key={`${filter.column}.${filter.operator}`}
      filter={filter}
      field={fields.find((f) => f.id === filter.column)}
      onChange={(f) => replace(i, f)}
      onRemove={() => remove(i)}
      labels={labels}
      locale={locale}
      datePresets={datePresets}
    />
  ))
  const addButton = fields.length ? (
    <AddFilter fields={fields} onAdd={add} labels={labels} locale={locale} datePresets={datePresets} />
  ) : null
  const clear = filters.length ? (
    <Button variant="ghost" size="sm" onClick={() => onFiltersChange([])}>
      {labels.clearAll}
    </Button>
  ) : null

  return (
    <div data-slot="filter-bar" className={cn("flex flex-wrap items-center gap-2", className)}>
      {onQueryChange ? (
        <SearchInput
          aria-label={labels.search}
          placeholder={searchPlaceholder ?? `${labels.search}…`}
          value={q ?? ""}
          onValueChange={onQueryChange}
          groupClassName="h-8 w-full sm:w-64"
        />
      ) : null}
      {isMobile ? (
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              <ListFilterIcon /> {labels.filters(filters.length)}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="p-4">
            <SheetHeader className="p-0">
              <SheetTitle>{labels.filters(filters.length)}</SheetTitle>
            </SheetHeader>
            <div className="flex flex-wrap gap-2">
              {chips}
              {addButton}
              {clear}
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <>
          {chips}
          {addButton}
          {clear}
        </>
      )}
      {actions ? <div className="ml-auto flex items-center gap-2">{actions}</div> : null}
    </div>
  )
}

