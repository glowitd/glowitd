import * as React from "react"
import { CircleAlertIcon, LockIcon, MapPinOffIcon, WrenchIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Eyebrow } from "./eyebrow"

type StatusScreenTone = "default" | "destructive" | "warning" | "info"
type StatusScreenVariant = "not-found" | "error" | "forbidden" | "maintenance"

const PRESETS: Record<
  StatusScreenVariant,
  {
    code?: string
    icon: React.ReactNode
    title: string
    description: string
    tone: StatusScreenTone
  }
> = {
  "not-found": {
    code: "404",
    icon: <MapPinOffIcon />,
    title: "Page not found",
    description: "This page doesn't exist, or it has moved. If a link brought you here, it may be out of date.",
    tone: "default",
  },
  error: {
    icon: <CircleAlertIcon />,
    title: "This page didn't load",
    description: "Something went wrong on our side. Try again, and if it keeps happening, come back in a few minutes.",
    tone: "destructive",
  },
  forbidden: {
    code: "403",
    icon: <LockIcon />,
    title: "You don't have access to this page",
    description: "Your account can't open this page. Ask whoever manages your account for access, or sign in with another one.",
    tone: "warning",
  },
  maintenance: {
    icon: <WrenchIcon />,
    title: "Down for maintenance",
    description: "We're carrying out planned maintenance. Check back in a few minutes.",
    tone: "info",
  },
}

const ICON_TONE: Record<StatusScreenTone, string> = {
  default: "bg-muted text-muted-foreground",
  destructive: "bg-destructive/10 text-destructive",
  warning: "bg-warning/10 text-warning",
  info: "bg-info/10 text-info",
}

const CODE_TONE: Record<StatusScreenTone, string> = {
  default: "text-brand",
  destructive: "text-destructive",
  warning: "text-warning",
  info: "text-info",
}

type StatusScreenBase = Omit<React.ComponentProps<"div">, "title"> & {
  /** An eyebrow above the title, such as `"404"`. `null` hides a preset's. */
  code?: React.ReactNode
  /** `null` hides a preset's icon. */
  icon?: React.ReactNode
  description?: React.ReactNode
  /** Buttons or links under the copy. */
  actions?: React.ReactNode
  /** Colours the icon and the code. Each preset sets its own. Default `"default"`. */
  tone?: StatusScreenTone
  /** The title's heading level. Default `h1`. */
  as?: "h1" | "h2" | "h3"
}

export type StatusScreenProps = StatusScreenBase &
  (
    | {
        /** Fills in the code, icon, title, description and tone. Each prop you pass wins. */
        variant: StatusScreenVariant
        title?: React.ReactNode
      }
    | { variant?: undefined; title: React.ReactNode }
  )

/**
 * A whole page that says why the content is not there: not found, an error,
 * no access, or maintenance. Use it in `not-found.tsx`, `error.tsx`,
 * `forbidden.tsx` and a maintenance page. For one panel that failed inside a
 * working page, use `ErrorState`.
 *
 * ```tsx
 * // app/not-found.tsx
 * <StatusScreen
 *   variant="not-found"
 *   actions={<Button asChild><Link href="/">Go to the home page</Link></Button>}
 * />
 * ```
 *
 * `variant` supplies the code, icon, title, description and tone; pass any of
 * them to override it. Without a `variant`, `title` is required.
 *
 * The title is an `h1`. Inside a layout that already has one, pass
 * `as="h2"`. It renders no `<main>`, because `AppShell` and your own layouts
 * already provide one, so it can sit in either.
 */
function StatusScreen({
  className,
  variant,
  code,
  icon,
  title,
  description,
  actions,
  tone,
  as: Title = "h1",
  ...props
}: StatusScreenProps) {
  const preset = variant ? PRESETS[variant] : undefined
  const resolvedTone = tone ?? preset?.tone ?? "default"
  const resolvedCode = code === undefined ? preset?.code : code
  const resolvedIcon = icon === undefined ? preset?.icon : icon
  const resolvedDescription = description === undefined ? preset?.description : description

  return (
    <div
      data-slot="status-screen"
      data-variant={variant}
      className={cn(
        "mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 px-4 py-16 text-center sm:py-24",
        className
      )}
      {...props}
    >
      {resolvedIcon ? (
        <div
          className={cn(
            "flex size-12 items-center justify-center rounded-full [&_svg]:size-6",
            ICON_TONE[resolvedTone]
          )}
        >
          {resolvedIcon}
        </div>
      ) : null}
      <div className="space-y-2">
        {resolvedCode ? (
          <Eyebrow className={CODE_TONE[resolvedTone]}>{resolvedCode}</Eyebrow>
        ) : null}
        <Title className="text-foreground text-2xl font-semibold tracking-tight text-balance">
          {title ?? preset?.title}
        </Title>
        {resolvedDescription ? (
          <p className="text-muted-foreground text-sm text-pretty">{resolvedDescription}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex w-full flex-col justify-center gap-2 pt-1 sm:flex-row sm:flex-wrap">{actions}</div>
      ) : null}
    </div>
  )
}

export { StatusScreen }
export type { StatusScreenTone, StatusScreenVariant }
