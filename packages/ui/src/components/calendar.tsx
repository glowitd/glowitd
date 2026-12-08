"use client"

import * as React from "react"
import { DayPicker, type DayButtonProps } from "@daypicker/react"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { cn } from "../lib/utils"
import {
  DEFAULT_DATE_LOCALE,
  compareISODates,
  addDays,
  dayOfWeek,
  isISODate,
  mergeDatePickerLabels,
  todayISO,
  utcNoon,
  weekStartsOnFor,
  type DateRangeValue,
  type DatePickerLabelsInput,
  type DayOfWeek,
  type ISODate,
} from "../lib/dates"
import { buttonVariants } from "./button"

/**
 * What every date control shares: the days that can be chosen, and how the
 * month grid reads. `DatePicker`, `DateRangePicker` and
 * `DateRangePickerPanel` take these too.
 */
export type CalendarOptions = {
  /** The earliest day that can be chosen. The months stop there too. */
  min?: ISODate
  /** The latest day that can be chosen. The months stop there too. */
  max?: ISODate
  /** Days that cannot be chosen, such as public holidays. */
  disabledDates?: ISODate[]
  /** Days of the week that cannot be chosen: `0` is Sunday, so `[0, 6]` is weekends. */
  disabledDaysOfWeek?: number[]
  /**
   * Return `true` for a day that cannot be chosen. A function, so it works
   * only from a client component; prefer `disabledDates` from a Server Component.
   */
  isDateDisabled?: (date: ISODate) => boolean
  /** `"dropdown"` shows month and year dropdowns, for a far-off date such as a date of birth. Default `"label"`. */
  captionLayout?: "label" | "dropdown"
  /** Show the days of the next and previous month in the grid. Default `true`. */
  showOutsideDays?: boolean
  /** Always show six weeks, so the height does not change between months. Default `true`. */
  fixedWeeks?: boolean
  /** A BCP 47 locale for month and weekday names and every label. Default `"en-US"`. */
  locale?: string
  /** The first column of the grid, `0` (Sunday) to `6`. Default: from `locale`'s region. */
  weekStartsOn?: DayOfWeek
  /** The IANA time zone that decides which day is today. Default: the browser's own. */
  timeZone?: string
  /**
   * The day to treat as today: ringed in the grid, and what presets resolve
   * against. Default: today in `timeZone`, read in the browser after
   * hydration, so the server's HTML has no today ring and a prerender never
   * reads the clock. Pass the server's `todayISO()` from a page rendered per
   * request to have the ring in the first paint.
   */
  today?: ISODate
  /** Replaces any built-in string. See `DATE_PICKER_LABELS`. */
  labels?: DatePickerLabelsInput
}

type CalendarBaseProps = CalendarOptions & {
  /** How many months to show side by side. Default `1`. */
  numberOfMonths?: number
  /** The month shown: any day in it. With `onMonthChange`, you control it. */
  month?: ISODate
  /** The month shown first. Default: the chosen day's month, or today's. */
  defaultMonth?: ISODate
  /** Called with the first day of the month shown after navigating. */
  onMonthChange?: (month: ISODate) => void
  /** Focus the chosen day, or today, when the calendar mounts. */
  autoFocus?: boolean
  className?: string
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

export type CalendarSingleProps = CalendarBaseProps & {
  mode?: "single"
  /** The chosen day, or `""` for none. */
  value?: ISODate
  defaultValue?: ISODate
  onValueChange?: (value: ISODate) => void
}

export type CalendarRangeProps = CalendarBaseProps & {
  mode: "range"
  /** The chosen range, or `undefined` for none. */
  value?: DateRangeValue
  defaultValue?: DateRangeValue
  /** Called once both ends are chosen. The first click of a range is not reported. */
  onValueChange?: (value: DateRangeValue | undefined) => void
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps

/* ------------------------------------------------------------- internals */

/** A day as a local `Date` at noon, which is how DayPicker counts days. */
function toLocalDate(value: ISODate): Date {
  const [year, month, day] = value.split("-").map(Number) as [number, number, number]
  const date = new Date(2000, 0, 1, 12)
  date.setFullYear(year, month - 1, day)
  return date
}

function toISO(date: Date): ISODate {
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

const noSubscription = () => () => {}

/**
 * `today`, or without it today in `timeZone` as the browser sees it. That is
 * `undefined` on the server and while hydrating, so the server's HTML and the
 * first client render match, and a prerender with Next.js Cache Components on
 * never reads the clock. React renders again with the browser's day straight
 * after hydration; a control mounted later reads it on its first render.
 */
export function useToday(today: ISODate | undefined, timeZone: string | undefined): ISODate | undefined {
  const browserToday = React.useCallback(() => today ?? todayISO({ timeZone }), [today, timeZone])
  const serverToday = React.useCallback(() => today, [today])
  return React.useSyncExternalStore(noSubscription, browserToday, serverToday)
}

/**
 * What DayPicker gets as `today` before the browser's day is known. DayPicker
 * reads the clock itself when it has none; this day is far from any month
 * shown, so nothing is ringed as today.
 */
const NO_TODAY = toLocalDate("1000-01-01")

/** Controlled when the prop is present at all, so a range can be controlled as `undefined`. */
export function useControlledState<T>(controlled: boolean, value: T, defaultValue: T, onChange?: (value: T) => void) {
  const [own, setOwn] = React.useState(defaultValue)
  const current = controlled ? value : own
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setOwn(next)
      onChange?.(next)
    },
    [controlled, onChange]
  )
  return [current, set] as const
}

/**
 * The keys the calendar handles. They stop at the calendar, so a grid or menu
 * the calendar sits in, even through a portal, never sees them twice.
 */
const OWN_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  "Enter",
  " ",
  "Escape",
])

/**
 * Stops the calendar's keys from reaching its React ancestors. Radix closes a
 * popover on Escape from a listener on the document, which runs first, so a
 * popover still closes.
 */
export function stopCalendarKeys(event: React.KeyboardEvent) {
  if (OWN_KEYS.has(event.key)) event.stopPropagation()
}

/** Whether a day can be chosen, from the `CalendarOptions` limits. */
export function useIsDateDisabled({
  min,
  max,
  disabledDates,
  disabledDaysOfWeek,
  isDateDisabled,
}: Pick<CalendarOptions, "min" | "max" | "disabledDates" | "disabledDaysOfWeek" | "isDateDisabled">) {
  const dates = React.useMemo(() => new Set(disabledDates ?? []), [disabledDates])
  const weekdays = React.useMemo(() => new Set(disabledDaysOfWeek ?? []), [disabledDaysOfWeek])
  return React.useCallback(
    (date: ISODate) =>
      (min !== undefined && compareISODates(date, min) < 0) ||
      (max !== undefined && compareISODates(date, max) > 0) ||
      dates.has(date) ||
      (weekdays.size > 0 && weekdays.has(dayOfWeek(date))) ||
      Boolean(isDateDisabled?.(date)),
    [min, max, dates, weekdays, isDateDisabled]
  )
}

/** `true` when a day inside the range (ends included) cannot be chosen. */
function spansDisabled(from: ISODate, to: ISODate, isDisabled: (date: ISODate) => boolean) {
  for (let day = from; compareISODates(day, to) <= 0; day = addDays(day, 1)) {
    if (isDisabled(day)) return true
  }
  return false
}

function CalendarDayButton({ day, modifiers, className, ...props }: DayButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null)

  // DayPicker moves focus by re-rendering the target day as `focused`.
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const rangeStart = Boolean(modifiers.range_start)
  const rangeEnd = Boolean(modifiers.range_end)
  const rangeMiddle = Boolean(modifiers.range_middle)
  const selectedSingle = Boolean(modifiers.selected) && !rangeStart && !rangeEnd && !rangeMiddle

  return (
    <button
      ref={ref}
      data-slot="calendar-day"
      data-selected-single={selectedSingle || undefined}
      data-range-start={rangeStart || undefined}
      data-range-end={rangeEnd || undefined}
      data-range-middle={rangeMiddle || undefined}
      data-preview={(modifiers.preview && !modifiers.selected) || undefined}
      data-today={modifiers.today || undefined}
      data-outside={modifiers.outside || undefined}
      data-disabled={modifiers.disabled || undefined}
      className={cn(
        "relative flex size-9 items-center justify-center rounded-md p-0 text-sm font-normal tabular-nums outline-none transition-[color,box-shadow]",
        "hover:bg-accent hover:text-accent-foreground",
        "focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-[today]:inset-ring data-[today]:inset-ring-brand",
        "data-[outside]:text-muted-foreground",
        "data-[preview]:rounded-none data-[preview]:bg-accent data-[preview]:text-accent-foreground",
        "data-[range-middle]:rounded-none data-[range-middle]:bg-accent data-[range-middle]:text-accent-foreground",
        "data-[selected-single]:bg-primary data-[selected-single]:text-primary-foreground",
        "data-[range-start]:bg-primary data-[range-start]:text-primary-foreground",
        "data-[range-end]:bg-primary data-[range-end]:text-primary-foreground",
        // On a lime fill the brand ring disappears in dark mode, where brand and
        // primary are the same lime, so today's ring takes the label's colour.
        "data-[today]:data-[selected-single]:inset-ring-primary-foreground data-[today]:data-[range-start]:inset-ring-primary-foreground data-[today]:data-[range-end]:inset-ring-primary-foreground",
        rangeStart && !rangeEnd && "rounded-r-none",
        rangeEnd && !rangeStart && "rounded-l-none",
        "data-[disabled]:pointer-events-none data-[disabled]:text-muted-foreground data-[disabled]:line-through data-[disabled]:opacity-50",
        className
      )}
      {...props}
    />
  )
}

function CalendarChevron({
  orientation,
  className,
}: {
  orientation?: "up" | "down" | "left" | "right"
  className?: string
}) {
  const Icon = orientation === "left" ? ChevronLeftIcon : orientation === "right" ? ChevronRightIcon : ChevronDownIcon
  return <Icon aria-hidden className={cn("size-4", className)} />
}

/* --------------------------------------------------------------- Calendar */

/**
 * A month grid for picking a day or a range, on its own: no field and no
 * popover. Use it inline on a page or in a panel, or inside a `Popover` you
 * already own. For a form field, use `DatePicker` or `DateRangePicker`.
 *
 * Values are `"YYYY-MM-DD"` strings (`ISODate`), never `Date`s, so a day
 * never shifts between the server's time zone and the browser's.
 *
 * ```tsx
 * const [due, setDue] = React.useState("2026-12-05")
 *
 * <Calendar value={due} onValueChange={setDue} min="2026-12-01" disabledDaysOfWeek={[0, 6]} />
 * ```
 *
 * With `mode="range"`, the value is `{ from, to }`, both ends inclusive.
 * The first click only marks the start; `onValueChange` runs once the second
 * click completes the range, so a half-chosen range never reaches your state.
 * A range cannot span a disabled day: a second click past one starts a new
 * range instead.
 *
 * ```tsx
 * const [range, setRange] = React.useState<DateRangeValue | undefined>()
 *
 * <Calendar mode="range" numberOfMonths={2} value={range} onValueChange={setRange} />
 * ```
 *
 * The keyboard follows the ARIA grid pattern: the arrow keys move by day and
 * week, Page Up and Page Down by month (with Shift, by year), Home and End to
 * the ends of the week, and Enter or Space chooses. These keys, and Escape,
 * stop at the calendar, so a data grid or menu around it does not act on
 * them too. Inside a `Popover` of your own, pass `autoFocus` so opening it
 * focuses the chosen day.
 */
function Calendar(props: CalendarProps) {
  const {
    min,
    max,
    disabledDates,
    disabledDaysOfWeek,
    isDateDisabled,
    captionLayout = "label",
    showOutsideDays = true,
    fixedWeeks = true,
    locale = DEFAULT_DATE_LOCALE,
    weekStartsOn,
    timeZone,
    today: todayProp,
    labels: labelsProp,
    numberOfMonths = 1,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    autoFocus = false,
    className,
    id,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
  } = props

  const singleProps = props.mode === "range" ? undefined : props
  const rangeProps = props.mode === "range" ? props : undefined

  const labels = React.useMemo(() => mergeDatePickerLabels(labelsProp), [labelsProp])
  const weekStart = weekStartsOn ?? weekStartsOnFor(locale)
  const today = useToday(todayProp, timeZone)
  const todayDate = React.useMemo(() => (today ? toLocalDate(today) : NO_TODAY), [today])
  const isDisabled = useIsDateDisabled({ min, max, disabledDates, disabledDaysOfWeek, isDateDisabled })

  const [singleValue, setSingleValue] = useControlledState<ISODate>(
    singleProps !== undefined && "value" in singleProps,
    singleProps?.value ?? "",
    singleProps?.defaultValue ?? "",
    singleProps?.onValueChange
  )
  const [rangeValue, setRangeValue] = useControlledState<DateRangeValue | undefined>(
    rangeProps !== undefined && "value" in rangeProps,
    rangeProps?.value,
    rangeProps?.defaultValue,
    rangeProps?.onValueChange
  )
  // The first click of a range, until the second completes it.
  const [anchor, setAnchor] = React.useState<ISODate>()
  const [hovered, setHovered] = React.useState<ISODate>()

  const chosenDay = singleProps ? (isISODate(singleValue) ? singleValue : undefined) : rangeValue?.from
  const shownMonth = monthProp && isISODate(monthProp) ? monthProp : undefined
  const firstMonth = defaultMonth && isISODate(defaultMonth) ? defaultMonth : (chosenDay ?? today)
  // Nothing says which month to show until the browser's today is known: on
  // the server and while hydrating. The grid is laid out, hidden, so the page
  // does not move when it appears, and remounted once the month is known,
  // because DayPicker reads its first month only once.
  const pending = firstMonth === undefined && shownMonth === undefined

  const { formatters, dayLabels } = React.useMemo(() => {
    const make = (options: Intl.DateTimeFormatOptions) => {
      const formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
      return (date: Date) => formatter.format(utcNoon(toISO(date)))
    }
    const caption = make({ month: "long", year: "numeric" })
    const full = make({ dateStyle: "full" })
    return {
      formatters: {
        formatCaption: caption,
        formatDay: make({ day: "numeric" }),
        formatWeekdayName: make({ weekday: "short" }),
        formatMonthDropdown: make({ month: "short" }),
        formatYearDropdown: make({ year: "numeric" }),
      },
      dayLabels: {
        labelDayButton: (date: Date, modifiers: Record<string, boolean>) =>
          [modifiers.today && labels.today, full(date), modifiers.selected && labels.selected]
            .filter(Boolean)
            .join(", "),
        labelGrid: caption,
        labelWeekday: make({ weekday: "long" }),
        labelNav: () => labels.navigation,
        labelNext: () => labels.nextMonth,
        labelPrevious: () => labels.previousMonth,
        labelMonthDropdown: () => labels.month,
        labelYearDropdown: () => labels.year,
      },
    }
  }, [locale, labels])

  const classNames = React.useMemo(
    () => ({
      months: "relative flex flex-col gap-4 md:flex-row",
      month: "grid grid-cols-[2.25rem_1fr_2.25rem] content-start gap-y-2",
      month_caption: "col-start-2 row-start-1 flex h-9 items-center justify-center",
      caption_label: cn(
        "font-medium select-none",
        captionLayout === "dropdown" &&
          "flex h-8 items-center gap-1 rounded-md pr-1 pl-2 [&>svg]:size-3.5 [&>svg]:text-muted-foreground"
      ),
      dropdowns: "flex h-9 items-center justify-center gap-1.5 font-medium",
      dropdown_root:
        "relative rounded-md border border-input shadow-xs has-focus-visible:border-ring has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50",
      dropdown: "absolute inset-0 cursor-pointer bg-popover text-popover-foreground opacity-0",
      button_previous: cn(
        buttonVariants({ variant: "ghost", size: "icon" }),
        "col-start-1 row-start-1 aria-disabled:pointer-events-none aria-disabled:opacity-50"
      ),
      button_next: cn(
        buttonVariants({ variant: "ghost", size: "icon" }),
        "col-start-3 row-start-1 aria-disabled:pointer-events-none aria-disabled:opacity-50"
      ),
      month_grid: "col-span-3 border-separate border-spacing-x-0 border-spacing-y-1",
      weekday: "size-9 p-0 text-xs font-normal text-muted-foreground select-none",
      day: "size-9 p-0 text-center",
      hidden: "invisible",
    }),
    [captionLayout]
  )

  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (!autoFocus || pending) return
    // The day DayPicker made tabbable: the chosen day, or today, or the first
    // that can be chosen. `preventScroll`, because a popover is still being
    // positioned when it mounts.
    rootRef.current
      ?.querySelector<HTMLButtonElement>('td button[tabindex="0"]')
      ?.focus({ preventScroll: true })
    // Only on mount, or once the grid appears: after that, DayPicker moves focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending])

  const preview =
    rangeProps && anchor !== undefined && hovered !== undefined
      ? compareISODates(anchor, hovered) <= 0
        ? { from: anchor, to: hovered }
        : { from: hovered, to: anchor }
      : undefined

  const shared = {
    lang: locale,
    numberOfMonths,
    captionLayout,
    navLayout: "around" as const,
    showOutsideDays,
    fixedWeeks,
    weekStartsOn: weekStart,
    today: todayDate,
    startMonth: min && isISODate(min) ? toLocalDate(min) : undefined,
    endMonth: max && isISODate(max) ? toLocalDate(max) : undefined,
    month: shownMonth ? toLocalDate(shownMonth) : undefined,
    defaultMonth: toLocalDate(firstMonth ?? "2000-01-01"),
    onMonthChange: onMonthChange ? (date: Date) => onMonthChange(toISO(date)) : undefined,
    disabled: (date: Date) => isDisabled(toISO(date)),
    modifiers: {
      preview: (date: Date) => {
        if (!preview) return false
        const day = toISO(date)
        return compareISODates(day, preview.from) >= 0 && compareISODates(day, preview.to) <= 0
      },
    },
    onDayMouseEnter: rangeProps ? (date: Date) => setHovered(toISO(date)) : undefined,
    onDayFocus: rangeProps ? (date: Date) => setHovered(toISO(date)) : undefined,
    formatters,
    labels: dayLabels,
    classNames,
    components: CALENDAR_COMPONENTS,
  }

  const shownRange = anchor ? { from: anchor, to: anchor } : rangeValue

  return (
    <div
      ref={rootRef}
      id={id}
      role={ariaLabel || ariaLabelledBy ? "group" : undefined}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      data-slot="calendar"
      onKeyDown={stopCalendarKeys}
      className={cn("w-fit p-3 text-sm", pending && "invisible", className)}
    >
      {rangeProps ? (
        <DayPicker
          key={pending ? "pending" : "ready"}
          {...shared}
          mode="range"
          selected={shownRange ? { from: toLocalDate(shownRange.from), to: toLocalDate(shownRange.to) } : undefined}
          onSelect={(_selected, triggerDate) => {
            const day = toISO(triggerDate)
            if (anchor === undefined) {
              setAnchor(day)
              return
            }
            const [from, to] = compareISODates(anchor, day) <= 0 ? [anchor, day] : [day, anchor]
            if (spansDisabled(from, to, isDisabled)) {
              setAnchor(day)
              return
            }
            setAnchor(undefined)
            setHovered(undefined)
            setRangeValue({ from, to })
          }}
        />
      ) : (
        <DayPicker
          key={pending ? "pending" : "ready"}
          {...shared}
          mode="single"
          selected={isISODate(singleValue) ? toLocalDate(singleValue) : undefined}
          onSelect={(_selected, triggerDate) => setSingleValue(toISO(triggerDate))}
        />
      )}
    </div>
  )
}

const CALENDAR_COMPONENTS = { Chevron: CalendarChevron, DayButton: CalendarDayButton }

export { Calendar }
