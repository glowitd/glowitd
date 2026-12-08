"use client"

import * as React from "react"
import { CalendarIcon, XIcon } from "lucide-react"

import { useIsMobile } from "../hooks/use-media-query"
import {
  DEFAULT_DATE_LOCALE,
  addMonths,
  compareISODates,
  formatDate,
  formatDateRange,
  isDateRangePresetId,
  isISODate,
  mergeDatePickerLabels,
  presetId,
  resolveDateRangePreset,
  todayISO,
  weekStartsOnFor,
  type DatePickerLabels,
  type DateRangePreset,
  type DateRangeValue,
  type ISODate,
} from "../lib/dates"
import { cn } from "../lib/utils"
import { Button } from "./button"
import {
  Calendar,
  stopCalendarKeys,
  useControlledState,
  useIsDateDisabled,
  useToday,
  type CalendarOptions,
} from "./calendar"
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "./popover"

/** The props a date field shares with `Combobox`, so it wires into `FormControl` and `FieldControl` the same way. */
export type DateFieldProps = {
  /** Shown on the trigger when nothing is chosen. Default `"Pick a date"`, or `"Pick a date range"`. */
  placeholder?: string
  /** `Intl.DateTimeFormat` options for the trigger text. Default `{ dateStyle: "medium" }`. */
  format?: Intl.DateTimeFormatOptions
  /** Adds a clear button inside the trigger while there is a value. */
  clearable?: boolean
  /**
   * Renders hidden inputs, so a native form or a Server Action receives the
   * value: `name` for a day, `<name>From` and `<name>To` for a range.
   */
  name?: string
  disabled?: boolean
  /** Matches `SelectTrigger` and `Combobox`: `"default"` is 36 px tall, `"sm"` is 32 px. */
  size?: "sm" | "default"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Classes for the trigger. It is `w-full` by default. */
  className?: string
  /** Goes on the trigger button, so a `<Label htmlFor>`, `FormControl` or `FieldControl` names it. */
  id?: string
  ref?: React.Ref<HTMLButtonElement>
  onBlur?: React.FocusEventHandler<HTMLButtonElement>
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

export type DatePickerProps = DateFieldProps &
  CalendarOptions & {
    /** The chosen day as `"YYYY-MM-DD"`, or `""` for none. */
    value?: ISODate
    defaultValue?: ISODate
    /** Called with the chosen day, or `""` when cleared. */
    onValueChange?: (value: ISODate) => void
  }

/** What `onValueChange` reports beside a range. */
export type DateRangeChangeDetails = {
  /** The id of the preset chosen, or `undefined` for a range chosen on the calendar or a clear. */
  preset?: string
}

type DateRangeStateProps = {
  /** The chosen range, or `undefined` for none. */
  value?: DateRangeValue
  defaultValue?: DateRangeValue
  /**
   * Called once a range is complete: two days chosen, or a preset. Reports
   * `undefined` when cleared. A half-chosen range is never reported.
   */
  onValueChange?: (value: DateRangeValue | undefined, details: DateRangeChangeDetails) => void
  /** Presets listed beside the calendar: built-in ids such as `"last-7-days"`, or your own. */
  presets?: DateRangePreset[]
  /**
   * The chosen preset's id. It is highlighted, and the trigger shows its label
   * instead of the dates. Without `value`, the range is resolved from it.
   */
  preset?: string
}

export type DateRangePickerPanelProps = CalendarOptions &
  DateRangeStateProps & {
    /** Focus the chosen day, or today, when the panel mounts. */
    autoFocus?: boolean
    className?: string
    "aria-label"?: string
    "aria-labelledby"?: string
  }

export type DateRangePickerProps = DateFieldProps & CalendarOptions & DateRangeStateProps

/* ------------------------------------------------------------- internals */

const sameRange = (a?: DateRangeValue, b?: DateRangeValue) => a?.from === b?.from && a?.to === b?.to

/** The value and preset of a range control, each controlled when its prop is present. */
function useDateRangeState(props: DateRangeStateProps & Pick<CalendarOptions, "timeZone" | "today" | "weekStartsOn" | "locale">) {
  const { presets = [], timeZone, locale = DEFAULT_DATE_LOCALE } = props
  const weekStartsOn = props.weekStartsOn ?? weekStartsOnFor(locale)
  // `undefined` on the server and while hydrating, unless `today` is passed.
  const today = useToday(props.today, timeZone)

  const findPreset = (id: string | undefined): DateRangePreset | undefined =>
    id === undefined
      ? undefined
      : (presets.find((p) => presetId(p) === id) ?? (isDateRangePresetId(id) ? id : undefined))
  // A preset is resolved only once today is known; until then it has no range.
  const resolve = (preset: DateRangePreset) =>
    today === undefined ? undefined : resolveDateRangePreset(preset, { today, weekStartsOn })
  // On a click, today can be read even if a render has not done it yet.
  const resolveNow = (preset: DateRangePreset) =>
    resolveDateRangePreset(preset, { today: today ?? todayISO({ timeZone }), weekStartsOn })

  const presetControlled = "preset" in props
  const valueControlled = "value" in props
  const [ownValue, setOwnValue] = React.useState(props.defaultValue)
  const [ownPreset, setOwnPreset] = React.useState<string>()

  // A preset given with no value, as from a URL holding only `?created=last-7-days`,
  // is resolved here.
  const controlledPreset = presetControlled ? findPreset(props.preset) : undefined
  const given = valueControlled ? props.value : ownValue
  const value = given ?? (controlledPreset ? resolve(controlledPreset) : undefined)

  // A preset of our own stays chosen only while the value is still its range.
  const ownPresetDef = findPreset(ownPreset)
  const ownPresetRange = ownPresetDef ? resolve(ownPresetDef) : undefined
  const preset = presetControlled
    ? props.preset
    : ownPresetRange && sameRange(ownPresetRange, value)
      ? ownPreset
      : undefined

  const set = (next: DateRangeValue | undefined, details: DateRangeChangeDetails) => {
    if (!valueControlled) setOwnValue(next)
    if (!presetControlled) setOwnPreset(details.preset)
    props.onValueChange?.(next, details)
  }

  return { value, preset, set, findPreset, resolve, resolveNow, today }
}

function presetLabel(preset: DateRangePreset, labels: DatePickerLabels) {
  return typeof preset === "string" ? labels.presets[preset] : preset.label
}

/**
 * The ids of the `<label>`s pointing at a button, so its accessible name can
 * be "label, value" rather than the label alone.
 */
function useLabelIds(trigger: React.RefObject<HTMLButtonElement | null>, prefix: string, skip: boolean) {
  const [ids, setIds] = React.useState<string>()
  React.useLayoutEffect(() => {
    if (skip) return
    const labels = Array.from(trigger.current?.labels ?? [])
    const next = labels
      .map((label, i) => {
        if (!label.id) label.id = `${prefix}-label-${i}`
        return label.id
      })
      .join(" ")
    setIds((current) => (current === next ? current : next || undefined))
  })
  return skip ? undefined : ids
}

type DateFieldShellProps = DateFieldProps & {
  open: boolean
  setOpen: (open: boolean) => void
  /** The value as text, or `undefined` when empty. */
  text: string | undefined
  placeholder: string
  clearLabel: string
  onClear: () => void
  hiddenInputs: React.ReactNode
  children: React.ReactNode
}

/** The trigger, clear button, hidden inputs and popover both pickers share. */
function DateFieldShell({
  open,
  setOpen,
  text,
  placeholder,
  clearable = false,
  clearLabel,
  onClear,
  hiddenInputs,
  children,
  disabled = false,
  size = "default",
  className,
  id,
  ref,
  onBlur,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: DateFieldShellProps) {
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const autoId = React.useId()
  const triggerId = id ?? `${autoId}-trigger`
  const valueId = `${autoId}-value`
  const labelIds = useLabelIds(triggerRef, autoId, Boolean(ariaLabel || ariaLabelledBy))

  // The name is the field's label followed by its value: "Due date, Dec 5, 2026".
  const labelledBy = ariaLabelledBy
    ? `${ariaLabelledBy} ${valueId}`
    : ariaLabel
      ? `${triggerId} ${valueId}`
      : labelIds
        ? `${labelIds} ${valueId}`
        : undefined

  return (
    <Popover open={open} onOpenChange={(next) => (disabled && next ? undefined : setOpen(next))}>
      <PopoverAnchor asChild>
        <div
          data-slot="date-picker"
          data-size={size}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            "relative isolate flex w-full min-w-0 items-center gap-2 px-3 text-sm data-[disabled]:opacity-50 data-[size=default]:h-9 data-[size=sm]:h-8",
            className
          )}
        >
          <PopoverTrigger asChild>
            <button
              ref={(node) => {
                triggerRef.current = node
                if (typeof ref === "function") ref(node)
                else if (ref) ref.current = node
              }}
              type="button"
              id={triggerId}
              disabled={disabled}
              onBlur={onBlur}
              aria-label={ariaLabel}
              aria-labelledby={labelledBy}
              aria-describedby={ariaDescribedBy}
              aria-invalid={ariaInvalid}
              data-slot="date-picker-trigger"
              className="absolute inset-0 -z-10 rounded-md border border-input bg-field shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed aria-invalid:border-destructive hover:bg-field-hover aria-invalid:ring-field-invalid"
            >
              <span id={valueId} className="sr-only">
                {text ?? placeholder}
              </span>
            </button>
          </PopoverTrigger>

          <CalendarIcon aria-hidden className="pointer-events-none relative size-4 shrink-0 text-muted-foreground" />
          {/* A copy of the trigger's text for the eye. `aria-disabled` tells contrast
              checkers it belongs to a disabled control, which WCAG exempts. */}
          <span
            aria-hidden
            aria-disabled={disabled || undefined}
            className={cn(
              "pointer-events-none relative min-w-0 flex-1 truncate",
              text === undefined && "text-muted-foreground"
            )}
          >
            {text ?? placeholder}
          </span>

          {clearable && text !== undefined && !disabled ? (
            <button
              type="button"
              aria-label={clearLabel}
              onClick={() => {
                onClear()
                triggerRef.current?.focus()
              }}
              data-slot="date-picker-clear"
              // A 24 px box (WCAG 2.5.8), with a -2 px margin so it takes the 20 px it used to.
              // An `after:` hit area is not enough here: the trigger sits under it, so only the button's own box counts.
              className="relative -m-0.5 flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground opacity-70 outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <XIcon className="size-3.5" />
            </button>
          ) : null}

          {hiddenInputs}
        </div>
      </PopoverAnchor>

      <PopoverContent
        align="start"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : placeholder}
        onKeyDown={stopCalendarKeys}
        className="w-auto p-0"
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}

function calendarOptions(props: CalendarOptions): CalendarOptions {
  const {
    min,
    max,
    disabledDates,
    disabledDaysOfWeek,
    isDateDisabled,
    captionLayout,
    showOutsideDays,
    fixedWeeks,
    locale,
    weekStartsOn,
    timeZone,
    today,
    labels,
  } = props
  return {
    min,
    max,
    disabledDates,
    disabledDaysOfWeek,
    isDateDisabled,
    captionLayout,
    showOutsideDays,
    fixedWeeks,
    locale,
    weekStartsOn,
    timeZone,
    today,
    labels,
  }
}

/* ------------------------------------------------------------- DatePicker */

/**
 * A form field for one day: a trigger like `Combobox`'s that opens a
 * `Calendar` in a popover. Use it for every date in a form, never
 * `<input type="date">`, which cannot be themed and differs in every browser.
 *
 * The value is a `"YYYY-MM-DD"` string, or `""` for none. Choosing a day
 * reports it, closes the popover and returns focus to the trigger.
 *
 * ```tsx
 * <Label htmlFor="due">Due date</Label>
 * <DatePicker id="due" name="due" defaultValue="2026-12-05" min="2026-12-01" clearable />
 * ```
 *
 * `name` renders a hidden input holding the day, so a Server Action reads it
 * with `formData.get("due")`. Inside `FormControl` or `FieldControl`, pass
 * `field.value` and `field.onChange`; the control's `id`, `aria-invalid` and
 * `aria-describedby` land on the trigger, and the trigger's name is its label
 * followed by the value: "Due date, Dec 5, 2026".
 *
 * Escape closes the calendar and keeps the value. The calendar's own keys
 * and that first Escape stop inside it, so a data grid around the field
 * does not act on them too.
 */
function DatePicker(props: DatePickerProps) {
  const { placeholder: placeholderProp, format, clearable, name, open: openProp, defaultOpen = false, onOpenChange } = props
  const labels = React.useMemo(() => mergeDatePickerLabels(props.labels), [props.labels])
  const locale = props.locale ?? DEFAULT_DATE_LOCALE

  const [value, setValue] = useControlledState<ISODate>(
    "value" in props,
    props.value ?? "",
    props.defaultValue ?? "",
    props.onValueChange
  )
  const [open, setOpen] = useControlledState(openProp !== undefined, openProp ?? false, defaultOpen, onOpenChange)
  const text = isISODate(value) ? formatDate(value, { locale, format }) : undefined

  return (
    <DateFieldShell
      {...props}
      open={open}
      setOpen={setOpen}
      text={text}
      placeholder={placeholderProp ?? labels.placeholder}
      clearable={clearable}
      clearLabel={labels.clearDate}
      onClear={() => setValue("")}
      hiddenInputs={name ? <input type="hidden" name={name} value={isISODate(value) ? value : ""} /> : null}
    >
      <Calendar
        {...calendarOptions(props)}
        mode="single"
        autoFocus
        value={value}
        onValueChange={(next) => {
          setValue(next)
          setOpen(false)
        }}
      />
    </DateFieldShell>
  )
}

/* --------------------------------------------------- DateRangePickerPanel */

/**
 * The first month to show so that `range`'s end is in the last month shown,
 * or `undefined` with no range while today is not known yet.
 */
function firstMonthFor(range: DateRangeValue | undefined, today: ISODate | undefined, months: number) {
  const end = range?.to ?? today
  return end === undefined ? undefined : addMonths(`${end.slice(0, 8)}01`, 1 - months)
}

/**
 * A range picker's contents with no trigger and no popover: presets on the
 * left and two months side by side from `md` up; below `md`, the presets
 * become a row of buttons above one month. Put it in a `Popover` you already
 * own, such as a filter's, rather than nesting a `DateRangePicker` there: a
 * popover inside a popover traps focus badly.
 *
 * ```tsx
 * <DateRangePickerPanel
 *   presets={["last-7-days", "last-30-days", "this-month"]}
 *   preset={preset}
 *   value={range}
 *   onValueChange={(next, { preset }) => {
 *     setRange(next)
 *     setPreset(preset)
 *   }}
 * />
 * ```
 *
 * `onValueChange` reports a range once both ends are chosen, with the
 * preset's id when one was picked, so you can store `"last-7-days"` and
 * resolve it later with `resolveDateRangePreset`.
 *
 * With two months showing, the days of neighbouring months are hidden unless
 * you set `showOutsideDays`, so no day appears twice.
 */
function DateRangePickerPanel(props: DateRangePickerPanelProps) {
  const { presets = [], autoFocus, className, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy } = props
  const labels = React.useMemo(() => mergeDatePickerLabels(props.labels), [props.labels])
  const { value, preset, set, resolve, resolveNow, today } = useDateRangeState(props)
  const isDisabled = useIsDateDisabled(props)
  const months = useIsMobile() ? 1 : 2

  const [month, setMonth] = React.useState(() => firstMonthFor(value, today, months))
  // With no range, the month is known once today is, straight after hydration.
  if (month === undefined && today !== undefined) setMonth(firstMonthFor(value, today, months))
  // Keep the chosen range in view when the layout changes between one and two months.
  const [shownMonths, setShownMonths] = React.useState(months)
  if (shownMonths !== months) {
    setShownMonths(months)
    setMonth(firstMonthFor(value, today, months))
  }

  const fits = (range: DateRangeValue) =>
    !isDisabled(range.from) &&
    !isDisabled(range.to) &&
    compareISODates(range.from, range.to) <= 0

  return (
    <div
      data-slot="date-range-picker-panel"
      role={ariaLabel || ariaLabelledBy ? "group" : undefined}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      onKeyDown={stopCalendarKeys}
      className={cn("flex w-fit flex-col md:flex-row", className)}
    >
      {presets.length ? (
        <div
          role="group"
          aria-label={labels.presetList}
          data-slot="date-range-picker-presets"
          className="flex w-0 min-w-full gap-1 overflow-x-auto border-b p-2 md:w-40 md:min-w-40 md:flex-col md:overflow-visible md:border-r md:border-b-0"
        >
          {presets.map((item) => {
            const id = presetId(item)
            // `undefined` until today is known; a click then resolves it.
            const range = resolve(item)
            const active = preset === id
            return (
              <Button
                key={id}
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={active}
                disabled={range ? !fits(range) : false}
                onClick={() => {
                  const chosen = range ?? resolveNow(item)
                  if (!fits(chosen)) return
                  setMonth(firstMonthFor(chosen, today, months))
                  set(chosen, { preset: id })
                }}
                className="shrink-0 justify-start font-normal aria-pressed:bg-accent aria-pressed:text-accent-foreground"
              >
                {presetLabel(item, labels)}
              </Button>
            )
          })}
        </div>
      ) : null}
      <Calendar
        {...calendarOptions(props)}
        mode="range"
        autoFocus={autoFocus}
        // Beside a second month, outside days would show the same days twice.
        showOutsideDays={props.showOutsideDays ?? months === 1}
        numberOfMonths={months}
        month={month}
        onMonthChange={setMonth}
        value={value}
        onValueChange={(next) => set(next, { preset: undefined })}
      />
    </div>
  )
}

/* -------------------------------------------------------- DateRangePicker */

/**
 * A form field for a range of days: the `DatePicker` trigger, opening a
 * `DateRangePickerPanel` with presets beside two months. The value is
 * `{ from, to }` as `"YYYY-MM-DD"` strings, both ends inclusive.
 *
 * ```tsx
 * <Label htmlFor="created">Created</Label>
 * <DateRangePicker
 *   id="created"
 *   name="created"
 *   presets={["today", "last-7-days", "last-30-days", "this-month", "last-month"]}
 * />
 * ```
 *
 * `name="created"` renders two hidden inputs, `createdFrom` and `createdTo`,
 * so the field posts like two dates. The range is reported once both ends are
 * chosen, or when a preset is picked, and the popover then closes. Picking a
 * preset reports its id too, `onValueChange(range, { preset: "last-7-days" })`,
 * and the trigger shows its label ("Last 7 days") rather than the dates.
 *
 * Built-in presets and fixed ranges work from a Server Component. A preset
 * whose `range` is a function works only from a client component.
 */
function DateRangePicker(props: DateRangePickerProps) {
  const { placeholder: placeholderProp, format, clearable, name, open: openProp, defaultOpen = false, onOpenChange } = props
  const labels = React.useMemo(() => mergeDatePickerLabels(props.labels), [props.labels])
  const locale = props.locale ?? DEFAULT_DATE_LOCALE
  const { value, preset, set, findPreset } = useDateRangeState(props)
  const [open, setOpen] = useControlledState(openProp !== undefined, openProp ?? false, defaultOpen, onOpenChange)

  const chosenPreset = findPreset(preset)
  const text = chosenPreset
    ? presetLabel(chosenPreset, labels)
    : value
      ? formatDateRange(value, { locale, format })
      : undefined

  const {
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    presets,
    preset: _preset,
    ...fieldProps
  } = props

  return (
    <DateFieldShell
      {...fieldProps}
      open={open}
      setOpen={setOpen}
      text={text}
      placeholder={placeholderProp ?? labels.rangePlaceholder}
      clearable={clearable}
      clearLabel={labels.clearRange}
      onClear={() => set(undefined, { preset: undefined })}
      hiddenInputs={
        name ? (
          <>
            <input type="hidden" name={`${name}From`} value={value?.from ?? ""} />
            <input type="hidden" name={`${name}To`} value={value?.to ?? ""} />
          </>
        ) : null
      }
    >
      <DateRangePickerPanel
        {...calendarOptions(props)}
        autoFocus
        presets={presets}
        preset={preset}
        value={value}
        onValueChange={(next, details) => {
          set(next, details)
          setOpen(false)
        }}
      />
    </DateFieldShell>
  )
}

export { DatePicker, DateRangePicker, DateRangePickerPanel }
