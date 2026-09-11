"use client"

import * as React from "react"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import { Spinner } from "../components/spinner"
import { SOCIAL_PROVIDERS, type SocialProviderId } from "./providers"

export type SocialSignInHandler = (provider: SocialProviderId) => void | Promise<void>

export type SocialButtonProps = Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  provider: SocialProviderId
  onSocial?: SocialSignInHandler
  /** "Continue with Google" vs just the mark. Default "full". */
  display?: "full" | "icon"
  /** Overrides the default "Continue with {label}". */
  label?: React.ReactNode
}

/**
 * One social sign-in button. Shows a spinner while its handler is in flight and
 * disables itself, so a double click cannot start two OAuth redirects.
 */
function SocialButton({
  className,
  provider,
  onSocial,
  display = "full",
  label,
  disabled,
  ...props
}: SocialButtonProps) {
  const [pending, setPending] = React.useState(false)
  const meta = SOCIAL_PROVIDERS[provider]
  const Icon = meta.icon
  const text = label ?? `Continue with ${meta.label}`

  async function handleClick() {
    if (!onSocial) return
    setPending(true)
    try {
      await onSocial(provider)
    } finally {
      // A successful social sign-in navigates away, so this often never runs.
      // It matters when the provider errors and the user stays on the page.
      setPending(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className={cn(display === "icon" && "px-0", className)}
      onClick={handleClick}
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

export type SocialButtonsProps = React.ComponentProps<"div"> & {
  /** Which providers to offer, in the order given. */
  providers: SocialProviderId[]
  onSocial?: SocialSignInHandler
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
 */
function SocialButtons({
  className,
  providers,
  onSocial,
  layout = "auto",
  disabled,
  ...props
}: SocialButtonsProps) {
  if (providers.length === 0) return null

  const resolved = layout === "auto" ? (providers.length > 3 ? "grid" : "stacked") : layout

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
        <SocialButton
          key={provider}
          provider={provider}
          onSocial={onSocial}
          display={resolved === "grid" ? "icon" : "full"}
          disabled={disabled}
        />
      ))}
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
