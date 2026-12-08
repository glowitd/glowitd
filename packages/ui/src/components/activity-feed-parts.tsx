"use client"

// The client parts of `ActivityFeed`: the times (a tooltip, and the switch to
// relative times after hydration), the day headings that depend on today, and
// "Load more". The feed itself is a Server Component in `activity-feed.tsx`.

import * as React from "react"
import { Loader2Icon } from "lucide-react"

import {
  absoluteTime,
  dayLabel,
  exactTime,
  parseTime,
  relativeTime,
  type ActivityFeedLabels,
} from "../lib/activity-feed-model"
import { Button } from "./button"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

/* ------------------------------------------------------------------ clock */

/** How often the clock ticks, and what it is rounded to. */
const TICK = 15_000
const clockListeners = new Set<() => void>()
let clockTimer: ReturnType<typeof setInterval> | undefined

function subscribeClock(listener: () => void) {
  clockListeners.add(listener)
  clockTimer ??= setInterval(() => clockListeners.forEach((notify) => notify()), TICK)
  return () => {
    clockListeners.delete(listener)
    if (clockListeners.size === 0 && clockTimer !== undefined) {
      clearInterval(clockTimer)
      clockTimer = undefined
    }
  }
}

/** The time rounded up to the next tick, so the snapshot stays equal between ticks and is never behind. */
const clockSnapshot = () => Math.ceil(Date.now() / TICK) * TICK
/** `null` on the server and while hydrating, so the first render matches the server's HTML. */
const serverClockSnapshot = () => null
const noSubscription = () => () => {}

/**
 * The browser's clock to 15 seconds, or `null` on the server and during
 * hydration. React renders with the server snapshot while it hydrates, then
 * again with the real one, so text that depends on the time changes after
 * hydration without a mismatch warning. A part mounted later, such as an item
 * from "Load more", reads the clock on its first render. With `live` false it
 * does not tick, for a feed whose times are measured from `now`.
 */
function useClock(live = true): number | null {
  return React.useSyncExternalStore(live ? subscribeClock : noSubscription, clockSnapshot, serverClockSnapshot)
}

/* ------------------------------------------------------------------ times */

/**
 * An item's time: relative to `now` if it is given, otherwise absolute on the
 * server and relative to the browser's clock after hydration. The exact time
 * is in a tooltip, on hover or focus, and in the accessible name.
 */
function ActivityTime({
  time,
  now,
  grouped,
  locale,
  timeZone,
}: {
  time: string
  now?: string
  grouped: boolean
  locale: string
  timeZone: string
}) {
  const clock = useClock(now === undefined)
  const date = parseTime(time)
  if (!date) return <time dateTime={time}>{time}</time>

  const fixedNow = now === undefined ? null : parseTime(now)
  const current = fixedNow ?? (clock === null ? null : new Date(clock))
  const text = current ? relativeTime(date, current, locale, timeZone) : absoluteTime(date, locale, timeZone, grouped)
  const exact = exactTime(date, locale, timeZone)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <time
          dateTime={time}
          tabIndex={0}
          aria-label={exact}
          data-slot="activity-feed-time"
          className="text-muted-foreground focus-visible:ring-ring/50 rounded-sm whitespace-nowrap outline-none focus-visible:ring-[3px]"
        >
          {text}
        </time>
      </TooltipTrigger>
      <TooltipContent>{exact}</TooltipContent>
    </Tooltip>
  )
}

/**
 * A day heading's text when the feed has no `now`: the full date on the
 * server, then "Today" or "Yesterday" from the browser's clock once hydrated.
 */
function ActivityDayLabel({
  time,
  locale,
  timeZone,
  labels,
}: {
  time: string
  locale: string
  timeZone: string
  labels: ActivityFeedLabels
}) {
  const clock = useClock()
  const date = parseTime(time)
  if (!date) return null
  return <>{dayLabel(date, clock === null ? null : new Date(clock), { locale, timeZone, labels })}</>
}

/* -------------------------------------------------------------- load more */

/**
 * "Load more" under the feed. It calls `onLoadMore` once and not again until
 * that load ends: when its promise settles, or, if it returns nothing, when
 * `itemsKey` changes because the new items arrived. A load that throws or
 * rejects shows an error and a retry button.
 */
function ActivityFeedLoadMore({
  hasMore,
  onLoadMore,
  itemsKey,
  labels,
}: {
  hasMore: boolean
  onLoadMore: () => void | Promise<unknown>
  itemsKey: string
  labels: ActivityFeedLabels
}) {
  const [status, setStatus] = React.useState<"idle" | "loading" | "error">("idle")
  /** True from `onLoadMore` until its batch arrives, so two clicks in one frame cannot both start a load. */
  const inFlight = React.useRef(false)
  /** With no promise from `onLoadMore`, a load ends when the items stop being these. */
  const awaitingItems = React.useRef<string | null>(null)
  const mounted = React.useRef(true)
  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const finish = React.useCallback((next: "idle" | "error") => {
    inFlight.current = false
    awaitingItems.current = null
    if (mounted.current) setStatus(next)
  }, [])

  React.useEffect(() => {
    if (awaitingItems.current !== null && awaitingItems.current !== itemsKey) finish("idle")
  }, [itemsKey, finish])

  const loadMore = () => {
    if (!hasMore || inFlight.current) return
    inFlight.current = true
    setStatus("loading")
    let result: unknown
    try {
      result = onLoadMore()
    } catch {
      finish("error")
      return
    }
    if (typeof result === "object" && result !== null && "then" in result) {
      Promise.resolve(result).then(
        () => finish("idle"),
        () => finish("error")
      )
    } else {
      awaitingItems.current = itemsKey
    }
  }

  return (
    <>
      {status === "error" ? (
        <div data-slot="activity-feed-load-more" className="flex flex-wrap items-center gap-x-3 gap-y-2 pl-11 text-sm">
          <span className="text-destructive">{labels.loadMoreError}</span>
          <Button size="sm" variant="outline" onClick={loadMore}>
            {labels.retry}
          </Button>
        </div>
      ) : hasMore ? (
        <div data-slot="activity-feed-load-more" className="pl-11">
          {/* `aria-disabled` rather than `disabled` while loading, so focus stays on the button. */}
          <Button size="sm" variant="outline" aria-disabled={status === "loading" || undefined} onClick={loadMore}>
            {status === "loading" ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
            {labels.loadMore}
          </Button>
        </div>
      ) : null}
      <div role="status" className="sr-only">
        {status === "loading" ? labels.loadingMore : status === "error" ? labels.loadMoreError : ""}
      </div>
    </>
  )
}

export { ActivityDayLabel, ActivityFeedLoadMore, ActivityTime }
