// The pure half of `ActivityFeed`: its types, its strings, and the date
// arithmetic. No `"use client"`, so the feed's Server Component and its client
// parts both import it.

import type * as React from "react"

/** How an item's icon is tinted. */
export type ActivityVariant = "default" | "success" | "warning" | "info" | "destructive"

/**
 * One line of an `ActivityFeed`: "**Sam Rivera** deployed **#42** · 5 min ago".
 *
 * ```tsx
 * const item: ActivityItem = {
 *   id: "evt_1",
 *   actor: { name: "Sam Rivera", avatarUrl: "/sam.png" },
 *   action: "deployed",
 *   target: <Link href="/deploys/42">#42</Link>,
 *   time: "2026-11-30T14:05:00Z",
 * }
 * ```
 */
export type ActivityItem = {
  /** Unique within the feed. */
  id: string
  /** Who did it. `null` for the system, shown as `labels.system`. */
  actor: { name: string; avatarUrl?: string } | null
  /** What they did: "deployed", "changed the status of". */
  action: React.ReactNode
  /** What they did it to, such as a link. Shown in medium weight after `action`. */
  target?: React.ReactNode
  /** When, as an ISO 8601 date-time such as `"2026-11-30T14:05:00Z"`. */
  time: string
  /** Shown in place of the actor's avatar. Decorative: the text names the actor. */
  icon?: React.ReactNode
  /** Tints the icon's circle. An avatar is never tinted. Default `"default"`. */
  variant?: ActivityVariant
  /** Indented under the line: a quoted comment, a diff summary, a `DescriptionList`. */
  detail?: React.ReactNode
}

/**
 * Every string `ActivityFeed` shows. Pass `labels` to replace any of them, to
 * translate the feed. Dates and relative times are not here: they come from
 * `Intl` and follow `locale`.
 *
 * ```tsx
 * <ActivityFeed items={items} locale="fr-FR" labels={{ today: "Aujourd’hui", yesterday: "Hier", loadMore: "Charger plus" }} />
 * ```
 */
export const ACTIVITY_FEED_LABELS = {
  /** The button under the list while `hasMore` is true. */
  loadMore: "Load more",
  /** Announced while a batch loads. */
  loadingMore: "Loading more activity…",
  /** Shown and announced when `onLoadMore` throws or rejects. */
  loadMoreError: "More activity could not load.",
  /** The button that calls `onLoadMore` again after an error. */
  retry: "Try again",
  /** The empty state's title, unless `emptyText` is passed. */
  empty: "No activity yet",
  /** The heading for the current day in `timeZone`. */
  today: "Today",
  /** The heading for the day before. */
  yesterday: "Yesterday",
  /** The name shown for an item whose `actor` is `null`. */
  system: "System",
}

/** The strings `ActivityFeed` shows. See `ACTIVITY_FEED_LABELS`. */
export type ActivityFeedLabels = typeof ACTIVITY_FEED_LABELS

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** `"2026-11-30"`: the calendar day `date` falls on in `timeZone`. */
export function dayKey(date: Date, timeZone: string): string {
  // en-CA formats a date as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date)
}

/** Whole calendar days from day `from` to day `to`, both `YYYY-MM-DD`. */
function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY)
}

/** The heading for a day: "Today", "Yesterday", or the full date. */
export function dayLabel(
  date: Date,
  now: Date | null,
  { locale, timeZone, labels }: { locale: string; timeZone: string; labels: ActivityFeedLabels }
): string {
  if (now) {
    const days = daysBetween(dayKey(date, timeZone), dayKey(now, timeZone))
    if (days === 0) return labels.today
    if (days === 1) return labels.yesterday
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone }).format(date)
}

/** The exact time, for the tooltip and the accessible name: "November 30, 2026 at 2:05:00 PM UTC". */
export function exactTime(date: Date, locale: string, timeZone: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "long", timeZone }).format(date)
}

/**
 * The absolute time shown before a relative one can be: the time of day under
 * a day heading ("2:05 PM"), the date and time without one.
 */
export function absoluteTime(date: Date, locale: string, timeZone: string, grouped: boolean): string {
  return new Intl.DateTimeFormat(
    locale,
    grouped ? { timeStyle: "short", timeZone } : { dateStyle: "medium", timeStyle: "short", timeZone }
  ).format(date)
}

/**
 * `date` relative to `now`, with `Intl.RelativeTimeFormat`: "now" under a
 * minute, then minutes, hours, and from a day back calendar days in
 * `timeZone` ("yesterday"), weeks, months and years.
 */
export function relativeTime(date: Date, now: Date, locale: string, timeZone: string): string {
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" })
  const diff = date.getTime() - now.getTime()
  const size = Math.abs(diff)
  const sign = diff < 0 ? -1 : 1
  if (size < MINUTE) return format.format(0, "second")
  if (size < HOUR) return format.format(sign * Math.floor(size / MINUTE), "minute")
  if (size < DAY) return format.format(sign * Math.floor(size / HOUR), "hour")
  const days = daysBetween(dayKey(now, timeZone), dayKey(date, timeZone))
  const whole = Math.abs(days)
  if (whole < 7) return format.format(days, "day")
  if (whole < 30) return format.format(sign * Math.floor(whole / 7), "week")
  if (whole < 365) return format.format(sign * Math.floor(whole / 30), "month")
  return format.format(sign * Math.floor(whole / 365), "year")
}

/** Parse an item's `time`. An unreadable one sorts last and shows as written. */
export function parseTime(time: string): Date | null {
  const date = new Date(time)
  return Number.isNaN(date.getTime()) ? null : date
}

/** Up to two initials for an avatar's fallback: "Sam Rivera" is "SR". */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("")
}

export type ActivityDay = { key: string; date: Date | null; items: ActivityItem[] }

/**
 * The items in date order, newest or oldest first, in one group or one per
 * day in `timeZone`. The sort is stable, so items with the same time keep
 * the order they were passed in.
 */
export function groupActivity(
  items: ActivityItem[],
  { order, groupBy, timeZone }: { order: "newest" | "oldest"; groupBy: "day" | false; timeZone: string }
): ActivityDay[] {
  const timed = items.map((item) => ({ item, date: parseTime(item.time) }))
  timed.sort((a, b) => {
    if (!a.date || !b.date) return a.date ? -1 : b.date ? 1 : 0
    return order === "newest" ? b.date.getTime() - a.date.getTime() : a.date.getTime() - b.date.getTime()
  })
  if (groupBy === false) return [{ key: "all", date: null, items: timed.map(({ item }) => item) }]
  const days: ActivityDay[] = []
  for (const { item, date } of timed) {
    const key = date ? dayKey(date, timeZone) : "unknown"
    const last = days[days.length - 1]
    if (last && last.key === key) last.items.push(item)
    else days.push({ key, date, items: [item] })
  }
  return days
}
