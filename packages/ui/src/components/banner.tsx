"use client"

import * as React from "react"
import { cva } from "class-variance-authority"
import { CircleCheckIcon, CircleXIcon, InfoIcon, MegaphoneIcon, TriangleAlertIcon, XIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Button } from "./button"

export type BannerVariant = "default" | "info" | "success" | "warning" | "destructive"

export type BannerProps = Omit<React.ComponentProps<"section">, "children" | "role"> & {
  /** The tone of the strip. Default `"default"`, a muted strip. */
  variant?: BannerVariant
  /** Replaces the variant's icon. Pass `null` to show none. */
  icon?: React.ReactNode
  /** The message: one line on a wide screen, wrapping on a phone. Links in it are underlined. */
  children: React.ReactNode
  /** After the message: a `Button` with `size="sm"`, or a link, such as "Upgrade". */
  action?: React.ReactNode
  /** Show a dismiss button. Clicking it hides the banner and calls `onDismiss`. Default `false`. */
  dismissible?: boolean
  /** Called once the banner is dismissed. Glow stores nothing: remember the dismissal here. */
  onDismiss?: () => void
  /**
   * Announce the message to screen readers when the banner appears after the
   * page has loaded: politely, or assertively for `destructive`. Leave it off
   * for a banner the server renders with the page, or it is read out over
   * the page. Default `false`.
   */
  live?: boolean
  /** The region's accessible name. Default `"Announcement"`. */
  "aria-label"?: string
  /** The dismiss button's accessible name. Default `"Dismiss announcement"`. */
  dismissLabel?: string
}

const bannerVariants = cva(
  "flex w-full items-start gap-3 border-b px-4 py-2 text-sm text-foreground sm:px-6 [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4",
  {
    variants: {
      variant: {
        default: "border-border bg-muted",
        info: "border-info/30 bg-info/10",
        success: "border-success/30 bg-success/10",
        warning: "border-warning/30 bg-warning/10",
        destructive: "border-destructive/30 bg-destructive/10",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

const ICONS: Record<BannerVariant, { icon: React.ReactNode; className: string }> = {
  default: { icon: <MegaphoneIcon />, className: "text-muted-foreground" },
  info: { icon: <InfoIcon />, className: "text-info" },
  success: { icon: <CircleCheckIcon />, className: "text-success" },
  warning: { icon: <TriangleAlertIcon />, className: "text-warning" },
  destructive: { icon: <CircleXIcon />, className: "text-destructive" },
}

/** Most severe first: the order `AppShell` stacks several banners in. */
const SEVERITY: Record<BannerVariant, number> = { destructive: 0, warning: 1, info: 2, success: 3, default: 4 }

/** A banner's rank for stacking: its `variant`'s severity, or last for anything else. */
function bannerSeverity(node: React.ReactNode): number {
  if (!React.isValidElement(node)) return SEVERITY.default
  const variant = (node.props as { variant?: unknown }).variant
  return typeof variant === "string" && variant in SEVERITY ? SEVERITY[variant as BannerVariant] : SEVERITY.default
}

/**
 * Moves focus to the first focusable element after `element` in document
 * order, so dismissing something does not drop focus onto `<body>`.
 */
function focusAfter(element: HTMLElement) {
  const focusable = document.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), main[tabindex]'
  )
  for (const candidate of focusable) {
    if (element.contains(candidate)) continue
    if (!(element.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING)) continue
    if (candidate.getClientRects().length === 0) continue
    candidate.focus()
    return
  }
}

/**
 * Hides on dismiss, moving focus on if it was inside, then calls `onDismiss`.
 * Shared by `Banner` and `AnnouncementBar`.
 */
function useDismiss(onDismiss: (() => void) | undefined) {
  const ref = React.useRef<HTMLElement>(null)
  const [dismissed, setDismissed] = React.useState(false)
  const dismiss = React.useCallback(() => {
    const element = ref.current
    if (element?.contains(document.activeElement)) focusAfter(element)
    setDismissed(true)
    onDismiss?.()
  }, [onDismiss])
  return { ref, dismissed, dismiss }
}

/** One callback ref that sets both refs. */
function useMergedRef<T>(own: React.RefObject<T | null>, other: React.Ref<T> | undefined) {
  return React.useCallback(
    (node: T | null) => {
      own.current = node
      if (typeof other === "function") other(node)
      else if (other) other.current = node
    },
    [own, other]
  )
}

/**
 * A full-width notice across the top of a signed-in app, for a message that
 * should stay on every page: a trial ending, an incident, planned maintenance.
 * Put it in `AppShell`'s `banner` slot, which draws it above the top bar.
 *
 * ```tsx
 * // app/(app)/layout.tsx — a Server Component
 * <AppShell
 *   nav={nav}
 *   banner={
 *     <Banner
 *       variant="warning"
 *       action={<Button size="sm" variant="outline" asChild><Link href="/billing">Upgrade</Link></Button>}
 *     >
 *       Your trial ends in 3 days.
 *     </Banner>
 *   }
 * >
 *   {children}
 * </AppShell>
 * ```
 *
 * It is a region named "Announcement" (`aria-label` changes it). A banner
 * rendered with the page is not a live region, so it is not read out over the
 * page; set `live` on one that appears later. `dismissible` adds a "Dismiss
 * announcement" button that hides the banner and calls `onDismiss`. Glow
 * stores nothing, so remember the dismissal in a cookie and stop rendering the
 * banner on the server.
 *
 * Use `Alert` for a message about one page, and `toast` for news that can
 * vanish in seconds.
 */
function Banner({
  variant = "default",
  icon,
  children,
  action,
  dismissible = false,
  onDismiss,
  live = false,
  "aria-label": label = "Announcement",
  dismissLabel = "Dismiss announcement",
  className,
  ref: refProp,
  ...props
}: BannerProps) {
  const { ref, dismissed, dismiss } = useDismiss(onDismiss)
  const setRef = useMergedRef(ref, refProp)

  // A live region announces what is added to it, not what it holds when it
  // appears. So a live banner renders its region empty, then the message.
  const [ready, setReady] = React.useState(!live)
  React.useEffect(() => {
    if (!live) return
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [live])

  if (dismissed) return null

  const preset = ICONS[variant]
  const shownIcon = icon === undefined ? preset.icon : icon

  return (
    <section
      ref={setRef}
      data-slot="banner"
      data-variant={variant}
      aria-label={label}
      className={cn(bannerVariants({ variant }), className)}
      {...props}
    >
      {shownIcon != null && shownIcon !== false ? (
        <span aria-hidden className={cn("flex h-8 shrink-0 items-center [&_svg]:size-4", preset.className)}>
          {shownIcon}
        </span>
      ) : null}
      <div className="flex min-h-8 min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1.5">
        <div
          data-slot="banner-message"
          aria-live={live ? (variant === "destructive" ? "assertive" : "polite") : undefined}
          aria-atomic={live ? true : undefined}
          className="min-w-0 py-1.5"
        >
          {ready ? children : null}
        </div>
        {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
      </div>
      {dismissible ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="-me-2 shrink-0"
          aria-label={dismissLabel}
          onClick={dismiss}
        >
          <XIcon />
        </Button>
      ) : null}
    </section>
  )
}

export { Banner, bannerSeverity, useDismiss, useMergedRef }
