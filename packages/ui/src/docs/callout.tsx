import * as React from "react"
import {
  CircleAlertIcon,
  InfoIcon,
  LightbulbIcon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"

const calloutVariants = cva(
  "my-6 flex gap-3 rounded-lg border border-l-[3px] px-4 py-3.5 text-sm [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      type: {
        note: "border-border border-l-muted-foreground bg-muted/40 [&>svg]:text-muted-foreground",
        info: "border-info/25 border-l-info bg-info/5 [&>svg]:text-info",
        tip: "border-primary/30 border-l-primary bg-primary/5 [&>svg]:text-brand",
        warning: "border-warning/25 border-l-warning bg-warning/5 [&>svg]:text-warning",
        danger: "border-destructive/25 border-l-destructive bg-destructive/5 [&>svg]:text-destructive",
      },
    },
    defaultVariants: { type: "note" },
  }
)

const ICONS = {
  note: InfoIcon,
  info: InfoIcon,
  tip: LightbulbIcon,
  warning: TriangleAlertIcon,
  danger: OctagonXIcon,
} as const

const DEFAULT_TITLES = {
  note: undefined,
  info: undefined,
  tip: "Tip",
  warning: "Careful",
  danger: "Don't",
} as const

/**
 * A string title with `backticks` renders the quoted parts as inline code. MDX
 * passes an attribute string through literally, so without this a title such
 * as "needs `block`" would show its backticks.
 */
function renderTitle(title: React.ReactNode) {
  if (typeof title !== "string") return title
  const parts = title.split("`")
  // No backticks, or an unpaired one: leave the string alone.
  if (parts.length < 3 || parts.length % 2 === 0) return title
  return parts
    .map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : part))
}

export type CalloutProps = Omit<React.ComponentProps<"aside">, "title"> &
  VariantProps<typeof calloutVariants> & {
    /** A string may quote code in backticks: `title="Add \`block\`"`. */
    title?: React.ReactNode
    /** Replace the default icon, or pass `null` for none. */
    icon?: React.ReactNode
  }

/**
 * An aside in a docs page. Five types, each with a job:
 *
 * - `note`    — context the reader can skip.
 * - `info`    — something they should know but need not act on.
 * - `tip`     — a better way to do what they are already doing.
 * - `warning` — a foot-gun; they can proceed, carefully.
 * - `danger`  — data loss, a security hole, or a thing that simply will not work.
 *
 * ```mdx
 * <Callout type="warning" title="One provider per app">
 *   Two `GlowProvider`s means two theme contexts, and the toggle will only
 *   drive one of them.
 * </Callout>
 * ```
 *
 * Reserve `danger` for actual danger. A page where everything is red reads as a
 * page where nothing is.
 */
function Callout({ className, type = "note", title, icon, children, ...props }: CalloutProps) {
  const Icon = ICONS[type ?? "note"]
  const heading = title ?? DEFAULT_TITLES[type ?? "note"]

  return (
    <aside
      // A `note`, not the `complementary` landmark an `<aside>` would be: a page
      // with several callouts would otherwise have several unnamed landmarks.
      role="note"
      data-slot="callout"
      data-type={type}
      className={cn(calloutVariants({ type }), className)}
      {...props}
    >
      {icon === null ? null : icon ? icon : <Icon aria-hidden />}
      <div className="min-w-0 flex-1 [&>:first-child]:mt-0 [&>:last-child]:mb-0">
        {heading ? <p className="text-foreground mb-1 font-medium">{renderTitle(heading)}</p> : null}
        {children}
      </div>
    </aside>
  )
}

export { Callout, calloutVariants }
