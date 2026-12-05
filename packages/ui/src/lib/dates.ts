// No "use client": a Server Component calls these to parse and resolve dates
// from `searchParams`, so this module must stay importable on the server.

/**
 * A calendar day as an ISO 8601 string, `"YYYY-MM-DD"`. It is not a `Date`: a
 * day has no time zone, so a string reads the same on the server and in every
 * browser, and it is what a URL parameter, a hidden input and a database
 * `date` column carry.
 */
export type ISODate = string

/** A range of days. Both ends are inclusive; a one-day range has `from === to`. */
export type DateRangeValue = { from: ISODate; to: ISODate }

/** A day of the week, `0` (Sunday) to `6` (Saturday), as `Date.prototype.getDay` counts. */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** The built-in presets of `DateRangePicker`, each resolved against today. */
export type DateRangePresetId =
  | "today"
  | "yesterday"
  | "last-7-days"
  | "last-30-days"
  | "last-90-days"
  | "this-week"
  | "last-week"
  | "this-month"
  | "last-month"
  | "this-quarter"
  | "this-year"
  | "last-year"

/**
 * A preset: a built-in id, or your own. A `range` function receives today as
 * an `ISODate`; it works only from a client component, because a Server
 * Component cannot pass a function.
 */
export type DateRangePreset =
  | DateRangePresetId
  | {
      id: string
      label: string
      range: DateRangeValue | ((today: ISODate) => DateRangeValue)
    }

/** The built-in preset ids, in the order the pickers list them. */
export const DATE_RANGE_PRESETS: readonly DateRangePresetId[] = [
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

/** Every built-in string of `Calendar`, `DatePicker` and `DateRangePicker`. */
export type DatePickerLabels = {
  /** `DatePicker`'s trigger text when empty. */
  placeholder: string
  /** `DateRangePicker`'s trigger text when empty. */
  rangePlaceholder: string
  /** The clear button on `DatePicker`. */
  clearDate: string
  /** The clear button on `DateRangePicker`. */
  clearRange: string
  previousMonth: string
  nextMonth: string
  /** The `nav` element holding the previous and next buttons. */
  navigation: string
  /** The month dropdown, with `captionLayout="dropdown"`. */
  month: string
  /** The year dropdown, with `captionLayout="dropdown"`. */
  year: string
  /** The group of preset buttons in `DateRangePickerPanel`. */
  presetList: string
  /** Starts a day's screen-reader label when it is today: "Today, Saturday, December 5, 2026". */
  today: string
  /** Ends a day's screen-reader label when it is chosen: "…, selected". */
  selected: string
  /** The label of each built-in preset. */
  presets: Record<DateRangePresetId, string>
}

/**
 * Labels as a `labels` prop takes them: any subset, with `presets` merged id
 * by id.
 */
export type DatePickerLabelsInput = Partial<Omit<DatePickerLabels, "presets">> & {
  presets?: Partial<Record<DateRangePresetId, string>>
}

/**
 * The English defaults of every built-in string. Spread it to translate the
 * pickers in one place:
 *
 * ```tsx
 * const labels = { ...DATE_PICKER_LABELS, placeholder: "Datum wählen", clearDate: "Datum löschen" }
 *
 * <DatePicker locale="de" labels={labels} />
 * ```
 */
export const DATE_PICKER_LABELS: DatePickerLabels = {
  placeholder: "Pick a date",
  rangePlaceholder: "Pick a date range",
  clearDate: "Clear date",
  clearRange: "Clear dates",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  navigation: "Change month",
  month: "Month",
  year: "Year",
  presetList: "Date ranges",
  today: "Today",
  selected: "selected",
  presets: {
    today: "Today",
    yesterday: "Yesterday",
    "last-7-days": "Last 7 days",
    "last-30-days": "Last 30 days",
    "last-90-days": "Last 90 days",
    "this-week": "This week",
    "last-week": "Last week",
    "this-month": "This month",
    "last-month": "Last month",
    "this-quarter": "This quarter",
    "this-year": "This year",
    "last-year": "Last year",
  },
}

/** `DATE_PICKER_LABELS` with a `labels` prop laid over it. */
export function mergeDatePickerLabels(labels?: DatePickerLabelsInput): DatePickerLabels {
  if (!labels) return DATE_PICKER_LABELS
  return {
    ...DATE_PICKER_LABELS,
    ...labels,
    presets: { ...DATE_PICKER_LABELS.presets, ...labels.presets },
  }
}

/** The locale every picker uses unless given one. Fixed, so the server and browser agree. */
export const DEFAULT_DATE_LOCALE = "en-US"

/* ---------------------------------------------------------------- parsing */

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/

function daysInMonth(year: number, month: number) {
  if (month === 2) return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

/**
 * `true` for a real calendar day written `YYYY-MM-DD`. `"2026-02-30"`,
 * `"2026-2-3"` and `"2026-02-03T00:00"` are `false`. Use it to drop a bad
 * value from a URL before it reaches a query.
 *
 * ```ts
 * const from = isISODate(searchParams.from) ? searchParams.from : undefined
 * ```
 */
export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== "string") return false
  const match = ISO_RE.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month)
}

/** `true` for one of the ids in `DATE_RANGE_PRESETS`. */
export function isDateRangePresetId(value: unknown): value is DateRangePresetId {
  return typeof value === "string" && (DATE_RANGE_PRESETS as readonly string[]).includes(value)
}

function parts(value: ISODate): [number, number, number] {
  const match = ISO_RE.exec(value)
  if (!match || !isISODate(value)) throw new RangeError(`Not a YYYY-MM-DD date: ${JSON.stringify(value)}`)
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

const pad = (n: number, width = 2) => String(n).padStart(width, "0")

function iso(year: number, month: number, day: number): ISODate {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`
}

/**
 * The day as a `Date` at 12:00 UTC. Formatted with `timeZone: "UTC"`, it shows
 * the same day in every zone, from UTC−12 to UTC+14.
 */
export function utcNoon(value: ISODate): Date {
  const [year, month, day] = parts(value)
  const date = new Date(Date.UTC(2000, 0, 1, 12))
  date.setUTCFullYear(year, month - 1, day)
  return date
}

function fromUTC(date: Date): ISODate {
  return iso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())
}

/* -------------------------------------------------------------- arithmetic */

/** The day `amount` days after `value`; negative goes back. */
export function addDays(value: ISODate, amount: number): ISODate {
  const date = utcNoon(value)
  date.setUTCDate(date.getUTCDate() + amount)
  return fromUTC(date)
}

/**
 * The same day `amount` months later, or the month's last day when it is
 * shorter: 31 January plus one month is 28 February (29 in a leap year).
 */
export function addMonths(value: ISODate, amount: number): ISODate {
  const [year, month, day] = parts(value)
  const index = year * 12 + (month - 1) + amount
  const nextYear = Math.floor(index / 12)
  const nextMonth = (index % 12) + 1
  return iso(nextYear, nextMonth, Math.min(day, daysInMonth(nextYear, nextMonth)))
}

/** The day of the week, `0` (Sunday) to `6`. */
export function dayOfWeek(value: ISODate): DayOfWeek {
  return utcNoon(value).getUTCDay() as DayOfWeek
}

/** The first day of `value`'s week, for a week starting on `weekStartsOn`. */
export function startOfWeek(value: ISODate, weekStartsOn: DayOfWeek): ISODate {
  return addDays(value, -((dayOfWeek(value) - weekStartsOn + 7) % 7))
}

function startOfMonth(value: ISODate): ISODate {
  return `${value.slice(0, 8)}01`
}

function endOfMonth(value: ISODate): ISODate {
  const [year, month] = parts(value)
  return iso(year, month, daysInMonth(year, month))
}

/** Compares two days: negative when `a` is earlier, `0` when equal. */
export function compareISODates(a: ISODate, b: ISODate): number {
  return a < b ? -1 : a > b ? 1 : 0
}

/* ------------------------------------------------------------------ today */

/**
 * Today as an `ISODate`, in the given IANA time zone, or the runtime's own
 * zone without one. At 23:30 on 4 December in New York it is still
 * `"2026-12-04"` there, and already `"2026-12-05"` in London.
 *
 * ```ts
 * todayISO({ timeZone: "Europe/London" })
 * ```
 */
export function todayISO({ timeZone, now = new Date() }: { timeZone?: string; now?: Date } = {}): ISODate {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    calendar: "gregory",
    numberingSystem: "latn",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(formatter.formatToParts(now).find((part) => part.type === type)?.value)
  return iso(get("year"), get("month"), get("day"))
}

/* ------------------------------------------------------------ week start */

// From CLDR 48's supplemental weekData (`firstDay`): the regions whose week
// starts on Sunday or Saturday. Every other region starts on Monday. A fixed table,
// not `Intl.Locale.prototype.getWeekInfo`, because that is missing from some
// browsers and Node versions, and a server and a browser that disagreed would
// render different grids.
const SUNDAY_REGIONS = new Set(
  "AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW".split(" ")
)
const SATURDAY_REGIONS = new Set("AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY".split(" "))

/**
 * The first day of the week for a BCP 47 locale: `0` for `"en-US"`, `1` for
 * `"en-GB"` and `"de"`, `6` for `"ar-EG"`. A locale with no region takes its
 * likeliest one, so `"de"` is read as `"de-DE"`.
 */
export function weekStartsOnFor(locale: string = DEFAULT_DATE_LOCALE): DayOfWeek {
  let region: string | undefined
  try {
    region = new Intl.Locale(locale).maximize().region
  } catch {
    return 1
  }
  if (!region) return 1
  if (SUNDAY_REGIONS.has(region)) return 0
  if (SATURDAY_REGIONS.has(region)) return 6
  return 1
}

/* ---------------------------------------------------------------- presets */

export type ResolveDateRangePresetOptions = {
  /** The IANA zone that decides which day is today. Default: the runtime's own. */
  timeZone?: string
  /** The first day of the week, for `this-week` and `last-week`. Default: from `locale`. */
  weekStartsOn?: DayOfWeek
  /** Sets the default `weekStartsOn`. Default `"en-US"`, whose week starts on Sunday. */
  locale?: string
  /** Resolve against this day rather than the real today. */
  today?: ISODate
}

/**
 * Turns a preset into the range it means today. "Last N days" ends today and
 * includes it, and "this month", "this quarter" and "this year" run to today,
 * not to the end of the period.
 *
 * Store the preset's id, not the range, in a URL, so a shared link keeps
 * meaning "the last seven days", and resolve it where you query:
 *
 * ```ts
 * resolveDateRangePreset("last-7-days", { today: "2026-12-05" })
 * // { from: "2026-11-29", to: "2026-12-05" }
 * ```
 *
 * Throws a `RangeError` for a string that is not a built-in id; check one
 * from a URL with `isDateRangePresetId` first.
 */
export function resolveDateRangePreset(
  preset: DateRangePreset,
  { timeZone, weekStartsOn, locale, today: todayOption }: ResolveDateRangePresetOptions = {}
): DateRangeValue {
  const today = todayOption ?? todayISO({ timeZone })
  if (typeof preset === "object") {
    return typeof preset.range === "function" ? preset.range(today) : preset.range
  }
  const weekStart = weekStartsOn ?? weekStartsOnFor(locale)
  const [year, month] = parts(today)
  const lastDays = (n: number) => ({ from: addDays(today, 1 - n), to: today })

  switch (preset) {
    case "today":
      return { from: today, to: today }
    case "yesterday": {
      const day = addDays(today, -1)
      return { from: day, to: day }
    }
    case "last-7-days":
      return lastDays(7)
    case "last-30-days":
      return lastDays(30)
    case "last-90-days":
      return lastDays(90)
    case "this-week":
      return { from: startOfWeek(today, weekStart), to: today }
    case "last-week": {
      const start = addDays(startOfWeek(today, weekStart), -7)
      return { from: start, to: addDays(start, 6) }
    }
    case "this-month":
      return { from: startOfMonth(today), to: today }
    case "last-month": {
      const previous = addMonths(startOfMonth(today), -1)
      return { from: previous, to: endOfMonth(previous) }
    }
    case "this-quarter":
      return { from: iso(year, month - ((month - 1) % 3), 1), to: today }
    case "this-year":
      return { from: iso(year, 1, 1), to: today }
    case "last-year":
      return { from: iso(year - 1, 1, 1), to: iso(year - 1, 12, 31) }
    default:
      throw new RangeError(`Unknown date range preset: ${JSON.stringify(preset)}`)
  }
}

/** The preset's id: the string itself, or the object's `id`. */
export function presetId(preset: DateRangePreset): string {
  return typeof preset === "string" ? preset : preset.id
}

/* ------------------------------------------------------------- formatting */

export type FormatDateOptions = {
  /** A BCP 47 locale. Default `"en-US"`. */
  locale?: string
  /** `Intl.DateTimeFormat` options. Default `{ dateStyle: "medium" }`. Any `timeZone` is ignored. */
  format?: Intl.DateTimeFormatOptions
}

const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = { dateStyle: "medium" }

function formatter(locale: string, format: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale, { ...format, timeZone: "UTC" })
}

/**
 * A day as text, through `Intl.DateTimeFormat`. It never shifts to the day
 * before or after, whatever the time zone. A value that is not an `ISODate` is
 * returned as it is.
 *
 * ```ts
 * formatDate("2026-12-05")                                        // "Dec 5, 2026"
 * formatDate("2026-12-05", { locale: "en-GB" })                   // "5 Dec 2026"
 * formatDate("2026-12-05", { format: { dateStyle: "full" } })     // "Saturday, December 5, 2026"
 * ```
 */
export function formatDate(
  value: ISODate,
  { locale = DEFAULT_DATE_LOCALE, format = DEFAULT_FORMAT }: FormatDateOptions = {}
): string {
  if (!isISODate(value)) return value
  return formatter(locale, format).format(utcNoon(value))
}

/**
 * A range as text, through `Intl.DateTimeFormat.prototype.formatRange`, so a
 * month or year the two ends share is written once. A one-day range reads as
 * that day. The dash between the ends has thin spaces around it.
 *
 * ```ts
 * formatDateRange({ from: "2026-12-01", to: "2026-12-07" })                     // "Dec 1 – 7, 2026"
 * formatDateRange({ from: "2026-12-01", to: "2026-12-07" }, { locale: "en-GB" }) // "1 – 7 Dec 2026"
 * ```
 */
export function formatDateRange(
  value: DateRangeValue,
  { locale = DEFAULT_DATE_LOCALE, format = DEFAULT_FORMAT }: FormatDateOptions = {}
): string {
  if (!isISODate(value.from) || !isISODate(value.to)) return `${value.from} – ${value.to}`
  const [from, to] = compareISODates(value.from, value.to) <= 0 ? [value.from, value.to] : [value.to, value.from]
  return formatter(locale, format).formatRange(utcNoon(from), utcNoon(to))
}
