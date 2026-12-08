import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { MessageSquareIcon } from "lucide-react"

import { ActivityFeed } from "../../src/components/activity-feed"
import { Card, CardContent, CardHeader, CardTitle } from "../../src/components/card"
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "../../src/components/description-list"
import { FilterBar } from "../../src/components/filter-bar"
import type { ActivityItem } from "../../src/lib/activity-feed-model"
import type { DataTableFilter, DataTableFilterField } from "../../src/lib/data-table-model"
import {
  AUDIT_PEOPLE,
  DEPLOYMENT_HISTORY,
  EVERY_VARIANT,
  NOW,
  makeAuditLog,
  type AuditEvent,
} from "./_activity"

const meta: Meta<typeof ActivityFeed> = {
  title: "Components/ActivityFeed",
  component: ActivityFeed,
  parameters: { layout: "fullscreen" },
}
export default meta
type Story = StoryObj<typeof ActivityFeed>

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-2xl">{children}</div>
}

/**
 * A deployment's history with `now` set: relative times ("4 min. ago"), and
 * "Today" and "Yesterday" headings, all rendered on the server. Hover or
 * focus a time for the exact one.
 */
export const RecordHistory: Story = {
  render: () => (
    <Frame>
      <ActivityFeed items={DEPLOYMENT_HISTORY} now={NOW} />
    </Frame>
  ),
}

/**
 * Every `variant` tints an icon's circle: the status colour on its 10% tint.
 * An item with no `icon` shows the actor's avatar, or a dot for the system.
 */
export const EveryVariant: Story = {
  render: () => (
    <Frame>
      <ActivityFeed items={EVERY_VARIANT} now={NOW} groupBy={false} />
    </Frame>
  ),
}

const WITH_DETAIL: ActivityItem[] = [
  {
    id: "d3",
    actor: { name: "Sam Rivera" },
    action: "commented on",
    target: (
      <a href="#pr-412" className="text-brand underline-offset-4 hover:underline">
        #412
      </a>
    ),
    time: "2026-11-30T14:52:00Z",
    icon: <MessageSquareIcon />,
    detail: (
      <blockquote className="border-border text-muted-foreground border-l-2 pl-3">
        The cart total rounds the wrong way for three-decimal currencies. Can we round
        once, at the end?
      </blockquote>
    ),
  },
  {
    id: "d2",
    actor: { name: "Priya Shah" },
    action: "changed the settings of",
    target: "checkout",
    time: "2026-11-30T14:20:00Z",
    detail: (
      <DescriptionList className="bg-card border-border rounded-md border px-3">
        <DescriptionItem>
          <DescriptionTerm>Region</DescriptionTerm>
          <DescriptionDetails>
            <s className="text-muted-foreground">Frankfurt (fra1)</s> London (lhr1)
          </DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Node.js</DescriptionTerm>
          <DescriptionDetails>
            <s className="text-muted-foreground">20</s> 22
          </DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>
    ),
  },
  {
    id: "d1",
    actor: null,
    action: "built",
    target: <code className="font-mono text-xs">a1b2c3d</code>,
    time: "2026-11-30T13:58:00Z",
    detail: <p className="text-muted-foreground">412 modules in 1 min 41 s · 2 warnings</p>,
  },
]

/** `detail` is indented under the line: a quoted comment, a `DescriptionList` of changes, a summary. */
export const WithDetail: Story = {
  render: () => (
    <Frame>
      <ActivityFeed items={WITH_DETAIL} now={NOW} />
    </Frame>
  ),
}

/**
 * `groupBy={false}`: one `<ol>` and no headings, so each time shows the date
 * before hydration. `order="oldest"` puts the first event at the top.
 */
export const Ungrouped: Story = {
  render: () => (
    <Frame>
      <ActivityFeed items={DEPLOYMENT_HISTORY} now={NOW} groupBy={false} order="oldest" />
    </Frame>
  ),
}

/** No items: `emptyText`, default "No activity yet", in an `EmptyState`. */
export const Empty: Story = {
  render: () => (
    <Frame>
      <ActivityFeed items={[]} now={NOW} />
    </Frame>
  ),
}

/**
 * No `now`: the server renders absolute times and dated headings, and the
 * browser switches to relative times and "Today" after hydration. Storybook
 * renders in the browser only, so here the times are relative to the real
 * clock from the first paint. The items are set a few minutes to a day
 * before the story loads.
 */
export const WithoutNow: Story = {
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => {
    const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
    const items: ActivityItem[] = DEPLOYMENT_HISTORY.map((item, index) => ({
      ...item,
      time: minutesAgo([3, 4, 19, 28, 24 * 60 + 5, 24 * 60 + 15][index]!),
    }))
    return (
      <Frame>
        <ActivityFeed items={items} />
      </Frame>
    )
  },
}

/* ---------------------------------------------------------- load more */

/** A mock API: the next `size` events after `cursor`, after 600 ms. */
function fetchAudit(cursor: number, size = 6): Promise<{ items: AuditEvent[]; next: number | null }> {
  const all = makeAuditLog(20)
  return new Promise((resolve) =>
    setTimeout(() => {
      const items = all.slice(cursor, cursor + size)
      resolve({ items, next: cursor + size < all.length ? cursor + size : null })
    }, 600)
  )
}

function LoadMoreDemo({ failSecond = false }: { failSecond?: boolean }) {
  const [feed, setFeed] = React.useState<{ items: AuditEvent[]; next: number | null }>(() => ({
    items: makeAuditLog(6),
    next: 6,
  }))
  const calls = React.useRef(0)
  return (
    <Frame>
      <ActivityFeed
        items={feed.items}
        now={NOW}
        hasMore={feed.next !== null}
        onLoadMore={async () => {
          calls.current += 1
          if (failSecond && calls.current === 1) {
            await new Promise((resolve) => setTimeout(resolve, 400))
            throw new Error("Network error")
          }
          const page = await fetchAudit(feed.next ?? 0)
          setFeed((current) => ({ items: [...current.items, ...page.items], next: page.next }))
        }}
      />
      <p className="text-muted-foreground mt-6 text-xs" aria-live="polite">
        {feed.items.length} of 20 loaded · onLoadMore called {calls.current} times
      </p>
    </Frame>
  )
}

/**
 * "Load more" against a 600 ms mock: the app keeps every loaded item in
 * `items`, and `onLoadMore` appends the next batch. Click twice quickly: it
 * loads once, because the button ignores clicks until the promise settles.
 */
export const LoadMore: Story = {
  render: () => <LoadMoreDemo />,
}

/** The first load rejects: an error and "Try again", which loads the batch. */
export const LoadMoreError: Story = {
  render: () => <LoadMoreDemo failSecond />,
}

/* --------------------------------------------------- audit log, filtered */

const AUDIT_FIELDS: DataTableFilterField[] = [
  {
    id: "actor",
    label: "Actor",
    type: "enum",
    options: AUDIT_PEOPLE.map((person) => ({ value: person.id, label: person.name })),
  },
  {
    id: "type",
    label: "Action",
    type: "enum",
    options: [
      { value: "deploy", label: "Deploys" },
      { value: "member", label: "Members" },
      { value: "security", label: "Security" },
      { value: "settings", label: "Settings" },
    ],
  },
  { id: "time", label: "Date", type: "date" },
]

function matches(event: AuditEvent, filter: DataTableFilter): boolean {
  const day = event.time.slice(0, 10)
  const value = filter.column === "actor" ? event.actorId : event.type
  if (filter.type === "enum") return filter.value.includes(value) === (filter.operator === "any-of")
  if (filter.type !== "date") return true
  if (filter.operator === "between") return day >= filter.value.from && day <= filter.value.to
  return filter.operator === "before" ? day < filter.value : day > filter.value
}

function AuditLog() {
  const all = React.useMemo(() => makeAuditLog(30), [])
  const [filters, setFilters] = React.useState<DataTableFilter[]>([
    { column: "type", type: "enum", operator: "any-of", value: ["deploy", "security"] },
  ])
  const shown = all.filter((event) => filters.every((filter) => matches(event, filter)))
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <FilterBar fields={AUDIT_FIELDS} filters={filters} onFiltersChange={setFilters} />
      <ActivityFeed items={shown} now={NOW} emptyText="No events match these filters" />
    </div>
  )
}

/**
 * An audit log with `FilterBar` above it, filtering on actor, action type and
 * date. The bar and the feed share the filters; in an app they share the URL,
 * through `useFilterState` and `parseDataTableSearchParams`.
 */
export const AuditLogWithFilters: Story = {
  render: () => <AuditLog />,
}

/* ------------------------------------------------------ in a detail page */

/** A record's history in a card, beside its details, as on a detail page. */
export const BesideDetails: Story = {
  render: () => (
    <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent>
          <DescriptionList>
            <DescriptionItem>
              <DescriptionTerm>Environment</DescriptionTerm>
              <DescriptionDetails>Production</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Branch</DescriptionTerm>
              <DescriptionDetails className="font-mono text-xs">main</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Region</DescriptionTerm>
              <DescriptionDetails>London (lhr1)</DescriptionDetails>
            </DescriptionItem>
          </DescriptionList>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityFeed items={DEPLOYMENT_HISTORY} now={NOW} />
        </CardContent>
      </Card>
    </div>
  ),
}
