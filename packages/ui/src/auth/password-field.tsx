"use client"

import * as React from "react"
import { EyeIcon, EyeOffIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Input } from "../components/input"

/**
 * A rough password-strength score, 0–4.
 *
 * Deliberately simple: length dominates, character variety adds a little. It is
 * feedback for the person typing, never a gate — enforce real policy on the
 * server, where Better Auth's `minPasswordLength` lives. If you need a serious
 * estimate, run zxcvbn in the app and pass the result in as `score`.
 */
export function scorePassword(password: string): number {
  if (!password) return 0
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (password.length >= 16) score++
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) =>
    re.test(password)
  ).length
  if (variety >= 3) score++
  return Math.min(score, 4)
}

const STRENGTH = [
  { label: "Too short", bar: "bg-destructive", filled: 1 },
  { label: "Weak", bar: "bg-destructive", filled: 1 },
  { label: "Fair", bar: "bg-warning", filled: 2 },
  { label: "Good", bar: "bg-info", filled: 3 },
  { label: "Strong", bar: "bg-success", filled: 4 },
] as const

export type PasswordStrengthProps = React.ComponentProps<"div"> & {
  /** The password to score, or pass `score` directly from your own estimator. */
  value?: string
  score?: number
}

/** A four-segment strength meter with a text label for screen readers. */
function PasswordStrength({ className, value = "", score, ...props }: PasswordStrengthProps) {
  const resolved = score ?? scorePassword(value)
  const meta = STRENGTH[resolved] ?? STRENGTH[0]

  if (!value && score === undefined) return null

  return (
    <div data-slot="password-strength" className={cn("flex flex-col gap-1.5", className)} {...props}>
      <div className="flex gap-1" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              i < meta.filled ? meta.bar : "bg-border"
            )}
          />
        ))}
      </div>
      <p className="text-muted-foreground text-xs" role="status">
        Password strength: {meta.label}
      </p>
    </div>
  )
}

export type PasswordFieldProps = Omit<React.ComponentProps<typeof Input>, "type"> & {
  /** Show the strength meter under the field. Use on sign-up and reset, not sign-in. */
  strength?: boolean
  /** Accessible name for the reveal toggle. */
  revealLabel?: string
}

/**
 * A password input with a reveal toggle and an optional strength meter.
 *
 * ```tsx
 * <PasswordField strength autoComplete="new-password" {...field} />
 * ```
 */
const PasswordField = React.forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { className, strength = false, revealLabel = "Show password", value, onChange, ...props },
  ref
) {
  const [visible, setVisible] = React.useState(false)
  // Track the value so the meter works whether the field is controlled or not.
  const [internal, setInternal] = React.useState("")
  const current = value !== undefined ? String(value) : internal

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Input
          ref={ref}
          type={visible ? "text" : "password"}
          className={cn("pr-10", className)}
          value={value}
          onChange={(event) => {
            if (value === undefined) setInternal(event.target.value)
            onChange?.(event)
          }}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : revealLabel}
          aria-pressed={visible}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          {visible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
        </button>
      </div>
      {strength ? <PasswordStrength value={current} /> : null}
    </div>
  )
})

export { PasswordField, PasswordStrength }
