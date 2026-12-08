import * as React from "react"

import {
  ACTIVITY_FEED_LABELS,
  dayLabel,
  groupActivity,
  initials,
  parseTime,
  type ActivityFeedLabels,
  type ActivityItem,
  type ActivityVariant,
} from "../lib/activity-feed-model"
import { cn } from "../lib/utils"
import { ActivityDayLabel, ActivityFeedLoadMore, ActivityTime } from "./activity-feed-parts"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar"
import { EmptyState } from "./empty-state"

/** The icon's circle for each `variant`: the status colour on its own 10% tint. */
const ICON_TINT: Record<ActivityVariant, string> = {
  default: "bg-muted text-muted-foreground",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  info: "bg-info/10 text-info",
  destructive: "bg-destructive/10 text-destructive",
}

export type ActivityFeedProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Every item loaded so far. The feed sorts them by `time`. */
  items: ActivityItem[]
  /**
   * The time to show relative times from, as an ISO 8601 date-time. Pass the
   * request time from the page, so the server and the browser agree. Without
   * it, the server shows absolute times and the browser switches to relative
   * ones after hydration.
   */
  now?: string
  /** `"day"` (default) puts the items under a heading per day in `timeZone`; `false` lists them in one `<ol>`. */
  groupBy?: "day" | false
  /** `"newest"` (default) or `"oldest"` first. */
  order?: "newest" | "oldest"
  /** The day headings' level. Default `3`, for a feed under a page's `h1` and a section's `h2`. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** A BCP 47 locale for dates and relative times. Default `"en-US"`. */
  locale?: string
  /** The IANA time zone days and times are shown in. Default `"UTC"`, so the server and the browser agree. */
  timeZone?: string
  /** There are more items to load. Shows "Load more" while `onLoadMore` is passed. Default `false`. */
  hasMore?: boolean
  /**
   * Load the next batch and add it to `items`. Return a promise: the button
   * does not call it again until the promise settles, and shows an error with
   * a retry if it rejects. With no promise, it waits until `items` changes.
   */
  onLoadMore?: () => void | Promise<unknown>
  /** The empty state's title. Default `labels.empty`, "No activity yet". */
  emptyText?: React.ReactNode
  /** Replaces any string in `ACTIVITY_FEED_LABELS`. */
  labels?: Partial<ActivityFeedLabels>
}

/**
 * A record's history or an audit log, at app density: who did what, to what,
 * and when, grouped by day. It renders an `<ol>` per day under a real
 * heading, with each time a `<time>` whose exact value is in a tooltip and in
 * its accessible name. It is a Server Component; only the times and "Load
 * more" are client parts.
 *
 * ```tsx
 * // app/deployments/[id]/page.tsx
 * import Link from "next/link"
 * import { RocketIcon } from "lucide-react"
 * import { ActivityFeed, type ActivityItem } from "@glowitd/ui"
 *
 * const items: ActivityItem[] = [
 *   {
 *     id: "evt_2",
 *     actor: { name: "Sam Rivera" },
 *     action: "deployed",
 *     target: <Link href="/deploys/42">#42</Link>,
 *     time: "2026-11-30T14:05:00Z",
 *     icon: <RocketIcon />,
 *     variant: "success",
 *   },
 *   { id: "evt_1", actor: null, action: "started a build", time: "2026-11-30T14:01:00Z" },
 * ]
 *
 * export default function Page() {
 *   return <ActivityFeed items={items} now={new Date().toISOString()} />
 * }
 * ```
 *
 * Pass `now`, the request time, so relative times ("5 min ago") and the
 * "Today" and "Yesterday" headings render on the server. Without it the
 * server renders absolute times and dated headings, and the browser switches
 * to relative ones after hydration with no hydration warning.
 *
 * For "Load more", the app keeps every loaded item in `items`, as with
 * `DataTable`'s `pagination="cursor"`: `hasMore` says whether there is
 * another batch, and `onLoadMore` appends it. `onLoadMore` is a function, so
 * a feed with it is rendered from a client component of your own.
 */
function ActivityFeed({
  items,
  now,
  groupBy = "day",
  order = "newest",
  headingLevel = 3,
  locale = "en-US",
  timeZone = "UTC",
  hasMore = false,
  onLoadMore,
  emptyText,
  labels: labelOverrides,
  className,
  ...props
}: ActivityFeedProps) {
  const labels = { ...ACTIVITY_FEED_LABELS, ...labelOverrides }
  const Heading = `h${headingLevel}` as const
  const nowDate = now === undefined ? null : parseTime(now)
  const days = groupActivity(items, { order, groupBy, timeZone })
  const grouped = groupBy === "day"
  const itemsKey = `${items.length}:${items[0]?.id ?? ""}:${items[items.length - 1]?.id ?? ""}`

  return (
    <div data-slot="activity-feed" className={cn("flex flex-col gap-6 text-sm", className)} {...props}>
      {items.length === 0 ? (
        <EmptyState title={emptyText ?? labels.empty} />
      ) : (
        days.map((day) => (
          <div key={day.key} data-slot="activity-feed-day" className="flex flex-col gap-3">
            {grouped && day.date ? (
              <Heading data-slot="activity-feed-heading" className="text-muted-foreground text-xs font-medium">
                {nowDate ? (
                  dayLabel(day.date, nowDate, { locale, timeZone, labels })
                ) : (
                  <ActivityDayLabel time={day.items[0]!.time} locale={locale} timeZone={timeZone} labels={labels} />
                )}
              </Heading>
            ) : null}
            <ol data-slot="activity-feed-list" className="flex flex-col">
              {day.items.map((item, index) => (
                <ActivityFeedItem
                  key={item.id}
                  item={item}
                  last={index === day.items.length - 1}
                  now={now}
                  grouped={grouped}
                  locale={locale}
                  timeZone={timeZone}
                  labels={labels}
                />
              ))}
            </ol>
          </div>
        ))
      )}
      {onLoadMore ? (
        <ActivityFeedLoadMore hasMore={hasMore} onLoadMore={onLoadMore} itemsKey={itemsKey} labels={labels} />
      ) : null}
    </div>
  )
}

function ActivityFeedItem({
  item,
  last,
  now,
  grouped,
  locale,
  timeZone,
  labels,
}: {
  item: ActivityItem
  last: boolean
  now?: string
  grouped: boolean
  locale: string
  timeZone: string
  labels: ActivityFeedLabels
}) {
  const name = item.actor?.name ?? labels.system
  return (
    <li data-slot="activity-feed-item" className={cn("relative flex gap-3", !last && "pb-5")}>
      {/* The line that joins this item's icon to the next one's. */}
      {last ? null : <span aria-hidden className="border-border absolute top-9 bottom-1 left-4 border-l" />}
      <ActivityFeedIcon item={item} />
      <div className="min-w-0 flex-1 pt-1.5">
        <p className="text-foreground leading-5">
          <span className="font-medium">{name}</span> {item.action}
          {item.target ? (
            <>
              {" "}
              <span className="font-medium">{item.target}</span>
            </>
          ) : null}{" "}
          <span aria-hidden className="text-muted-foreground">
            ·
          </span>{" "}
          <ActivityTime time={item.time} now={now} grouped={grouped} locale={locale} timeZone={timeZone} />
        </p>
        {item.detail ? (
          <div data-slot="activity-feed-detail" className="mt-2">
            {item.detail}
          </div>
        ) : null}
      </div>
    </li>
  )
}

/** The icon, the actor's avatar, or a dot for the system. Decorative: the text names the actor. */
function ActivityFeedIcon({ item }: { item: ActivityItem }) {
  if (!item.icon && item.actor) {
    return (
      <Avatar aria-hidden data-slot="activity-feed-avatar" className="ring-background ring-4">
        {item.actor.avatarUrl ? <AvatarImage src={item.actor.avatarUrl} alt="" /> : null}
        <AvatarFallback className="text-xs">{initials(item.actor.name)}</AvatarFallback>
      </Avatar>
    )
  }
  return (
    <span
      aria-hidden
      data-slot="activity-feed-icon"
      data-variant={item.variant ?? "default"}
      className={cn(
        "ring-background relative flex size-8 shrink-0 items-center justify-center rounded-full ring-4 [&_svg]:size-4",
        ICON_TINT[item.variant ?? "default"]
      )}
    >
      {item.icon ?? <span className="size-2 rounded-full bg-current" />}
    </span>
  )
}

export { ActivityFeed, ACTIVITY_FEED_LABELS }
export type { ActivityFeedLabels, ActivityItem, ActivityVariant }
