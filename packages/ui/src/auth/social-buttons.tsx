"use client"

import * as React from "react"

import { cn } from "../lib/utils"
import { Alert, AlertDescription } from "../components/alert"
import { Button } from "../components/button"
import { Spinner } from "../components/spinner"
import { errorMessage } from "./errors"
import { SOCIAL_PROVIDERS, type SocialProviderId } from "./providers"

export type SocialSignInHandler = (provider: SocialProviderId) => void | Promise<void>

/** Receives whatever a `SocialSignInHandler` threw. */
export type SocialErrorHandler = (error: unknown) => void

/**
 * Classes for an auth alert that takes focus after a failure. It is not a Tab
 * stop (`tabIndex={-1}`), so the ring shows only when focus came from a key.
 */
export const FOCUSED_ALERT =
  "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none"

/**
 * Moves focus to an alert after each failure, so a keyboard or screen-reader
 * user lands on the message rather than on a button that was disabled. Call
 * `focusAlert()` in the same update that shows the message: the focus happens
 * in an effect, once the alert is in the DOM. A `requestAnimationFrame` can run
 * before React commits, and then finds no alert.
 */
export function useAlertFocus() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [failures, setFailures] = React.useState(0)
  React.useEffect(() => {
    if (failures > 0) ref.current?.focus()
  }, [failures])
  const focusAlert = React.useCallback(() => setFailures((n) => n + 1), [])
  return [ref, focusAlert] as const
}

export type SocialButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "onClick" | "onError"
> & {
  provider: SocialProviderId
  /** Starts this provider's sign-in. Throw to report an error. */
  onSocial?: SocialSignInHandler
  /**
   * Called with what `onSocial` threw. The button catches every failure, so
   * none reaches the console as an unhandled rejection, but it has nowhere to
   * show a message: pass `onError`, or use `SocialButtons`, which shows it.
   * Without `onError`, the failure is logged with `console.error`.
   */
  onError?: SocialErrorHandler
  /** "Continue with Google" vs just the mark. Default "full". */
  display?: "full" | "icon"
  /** Overrides the default "Continue with {label}". */
  label?: React.ReactNode
}

type SocialButtonViewProps = Omit<SocialButtonProps, "onSocial" | "onError"> & {
  pending: boolean
  onClick: () => void
}

/** The button itself. Whoever renders it owns the pending state. */
function SocialButtonView({
  className,
  provider,
  display = "full",
  label,
  disabled,
  pending,
  onClick,
  ...props
}: SocialButtonViewProps) {
  const meta = SOCIAL_PROVIDERS[provider]
  const Icon = meta.icon
  const text = label ?? `Continue with ${meta.label}`

  return (
    <Button
      type="button"
      variant="outline"
      className={cn(display === "icon" && "px-0", className)}
      onClick={onClick}
      disabled={disabled || pending}
      aria-label={display === "icon" ? `Continue with ${meta.label}` : undefined}
      data-provider={provider}
      {...props}
    >
      {pending ? <Spinner className="text-current" /> : <Icon className="size-4" />}
      {display === "full" ? text : null}
    </Button>
  )
}

/**
 * Calls `onSocial` and hands a failure to `onError`, so a rejection never
 * escapes. A successful social sign-in usually navigates away; the caller's
 * pending state matters when the provider fails and the person stays.
 */
async function runSocial(
  provider: SocialProviderId,
  onSocial: SocialSignInHandler,
  onError: SocialErrorHandler
) {
  try {
    await onSocial(provider)
  } catch (cause) {
    onError(cause)
  }
}

/**
 * One social sign-in button. Shows a spinner while its handler is in flight and
 * disables itself, so a double click cannot start two OAuth redirects.
 *
 * ```tsx
 * <SocialButton
 *   provider="google"
 *   onSocial={handlers.onSocial}
 *   onError={(error) => setMessage(errorMessage(error))}
 * />
 * ```
 *
 * It catches what `onSocial` throws and passes it to `onError`. For a group of
 * buttons that shows the message itself, use `SocialButtons`.
 */
function SocialButton({ onSocial, onError, ...props }: SocialButtonProps) {
  const [pending, setPending] = React.useState(false)

  async function handleClick() {
    if (!onSocial) return
    setPending(true)
    await runSocial(props.provider, onSocial, onError ?? console.error)
    setPending(false)
  }

  return <SocialButtonView {...props} pending={pending} onClick={() => void handleClick()} />
}

/**
 * Column counts that divide the provider list evenly, so the last row is never
 * a lone orphan button. Static strings because Tailwind cannot see a template
 * literal like `grid-cols-${n}`.
 */
const GRID_COLUMNS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-3",
  7: "grid-cols-4",
  8: "grid-cols-4",
  9: "grid-cols-3",
}

export type SocialButtonsProps = Omit<React.ComponentProps<"div">, "onError"> & {
  /** Which providers to offer, in the order given. */
  providers: SocialProviderId[]
  /** Starts a provider's sign-in. Throw to show an error. */
  onSocial?: SocialSignInHandler
  /**
   * Called with what `onSocial` threw, in place of the alert under the
   * buttons. `SignInForm` and `SignUpForm` pass it, to show the message in
   * their own alert.
   */
  onError?: SocialErrorHandler
  /**
   * "stacked" — one full-width button each. Best for 1–3 providers.
   * "grid"    — icon-only buttons in a row. Best for 4+.
   * "auto"    — stacked up to 3, grid beyond. Default.
   */
  layout?: "stacked" | "grid" | "auto"
  disabled?: boolean
}

/**
 * The social sign-in block.
 *
 * ```tsx
 * <SocialButtons providers={["google", "microsoft", "github"]} onSocial={handlers.onSocial} />
 * ```
 *
 * While `onSocial` runs, the pressed button shows a spinner and the others are
 * disabled. If it throws, the block catches it. With no `onError`, it shows
 * `errorMessage(error)` in an alert under the buttons and moves focus to it.
 * With `onError`, it hands the error over and shows nothing itself.
 */
function SocialButtons({
  className,
  providers,
  onSocial,
  onError,
  layout = "auto",
  disabled,
  ...props
}: SocialButtonsProps) {
  const [pending, setPending] = React.useState<SocialProviderId | null>(null)
  const [failure, setFailure] = React.useState<string | null>(null)
  const [alertRef, focusAlert] = useAlertFocus()

  if (providers.length === 0) return null

  const resolved = layout === "auto" ? (providers.length > 3 ? "grid" : "stacked") : layout

  function showFailure(cause: unknown) {
    setFailure(errorMessage(cause))
    focusAlert()
  }

  async function handleClick(provider: SocialProviderId) {
    if (!onSocial) return
    setPending(provider)
    setFailure(null)
    await runSocial(provider, onSocial, onError ?? showFailure)
    setPending(null)
  }

  return (
    <div
      data-slot="social-buttons"
      className={cn(
        resolved === "grid"
          ? cn("grid gap-2", GRID_COLUMNS[providers.length] ?? "grid-cols-4")
          : "flex flex-col gap-2",
        className
      )}
      {...props}
    >
      {providers.map((provider) => (
        <SocialButtonView
          key={provider}
          provider={provider}
          display={resolved === "grid" ? "icon" : "full"}
          disabled={disabled || (pending !== null && pending !== provider)}
          pending={pending === provider}
          onClick={() => void handleClick(provider)}
        />
      ))}
      {failure ? (
        <Alert
          ref={alertRef}
          tabIndex={-1}
          variant="destructive"
          className={cn("col-span-full", FOCUSED_ALERT)}
        >
          <AlertDescription>{failure}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  )
}

/** "or" rule between the social block and the email form. */
function AuthDivider({
  className,
  children = "or",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="auth-divider"
      className={cn("flex items-center gap-3", className)}
      {...props}
    >
      <span className="bg-border h-px flex-1" aria-hidden />
      <span className="text-muted-foreground text-xs">{children}</span>
      <span className="bg-border h-px flex-1" aria-hidden />
    </div>
  )
}

export { AuthDivider, SocialButton, SocialButtons }
