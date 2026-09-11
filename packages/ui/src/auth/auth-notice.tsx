"use client"

import * as React from "react"
import { MailCheckIcon, MailWarningIcon, ShieldCheckIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import { Spinner } from "../components/spinner"
import { errorMessage } from "./errors"
import { Alert, AlertDescription } from "../components/alert"

export type AuthNoticeProps = Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Buttons or links under the copy. */
  actions?: React.ReactNode
  tone?: "default" | "success" | "warning"
}

/**
 * The "we've sent you something, go and look" screen — the shape every
 * dead-end auth state shares. `CheckEmail` and `VerifyEmailNotice` below are
 * the two you will actually reach for.
 */
function AuthNotice({
  className,
  icon,
  title,
  description,
  actions,
  tone = "default",
  ...props
}: AuthNoticeProps) {
  return (
    <div
      data-slot="auth-notice"
      className={cn("flex flex-col items-center gap-5 text-center", className)}
      {...props}
    >
      {icon ? (
        <div
          className={cn(
            "flex size-12 items-center justify-center rounded-full [&_svg]:size-6",
            tone === "success" && "bg-success/10 text-success",
            tone === "warning" && "bg-warning/10 text-warning",
            tone === "default" && "bg-accent text-accent-foreground"
          )}
        >
          {icon}
        </div>
      ) : null}
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        {description ? (
          <p className="text-muted-foreground text-sm text-pretty">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex w-full flex-col gap-2 pt-1">{actions}</div> : null}
    </div>
  )
}

export type CheckEmailProps = React.ComponentProps<"div"> & {
  /** The address the message went to. Shown so a typo is obvious. */
  email?: string
  /** What was sent. Changes the copy. Default "magic-link". */
  kind?: "magic-link" | "verification" | "reset"
  /** Resend handler. The button enforces a cooldown so it cannot be hammered. */
  onResend?: () => void | Promise<void>
  /** Seconds before resend is available again. Default 30. */
  resendCooldown?: number
  /** "Wrong address?" escape hatch. */
  changeEmailHref?: string
  onChangeEmail?: () => void
}

const COPY = {
  "magic-link": {
    title: "Check your email",
    body: "We've sent you a sign-in link. Open it on this device and you'll be signed straight in.",
  },
  verification: {
    title: "Verify your email",
    body: "We've sent you a link to confirm your address. Your account is ready once you've opened it.",
  },
  reset: {
    title: "Check your email",
    body: "If an account exists for that address, a password reset link is on its way.",
  },
} as const

/**
 * The screen after a magic link, verification email or reset email is sent.
 *
 * ```tsx
 * <CheckEmail
 *   email="alex@company.com"
 *   kind="magic-link"
 *   onResend={() => authClient.signIn.magicLink({ email })}
 *   onChangeEmail={() => router.back()}
 * />
 * ```
 */
function CheckEmail({
  className,
  email,
  kind = "magic-link",
  onResend,
  resendCooldown = 30,
  changeEmailHref,
  onChangeEmail,
  ...props
}: CheckEmailProps) {
  const [seconds, setSeconds] = React.useState(0)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const copy = COPY[kind]

  React.useEffect(() => {
    if (seconds <= 0) return
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  async function resend() {
    setBusy(true)
    setError(null)
    try {
      await onResend?.()
      setSeconds(resendCooldown)
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div data-slot="check-email" className={cn("flex flex-col gap-4", className)} {...props}>
      {error ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <AuthNotice
        icon={<MailCheckIcon />}
        title={copy.title}
        description={
          email ? (
            <>
              {copy.body.replace("We've sent you", "We've sent")} to <strong>{email}</strong>.
            </>
          ) : (
            copy.body
          )
        }
        actions={
          <>
            {onResend ? (
              <Button variant="outline" onClick={resend} disabled={busy || seconds > 0}>
                {busy ? <Spinner className="text-current" /> : null}
                {seconds > 0 ? `Resend in ${seconds}s` : "Resend email"}
              </Button>
            ) : null}
            {changeEmailHref ? (
              <Button variant="ghost" asChild>
                <a href={changeEmailHref}>Use a different email</a>
              </Button>
            ) : onChangeEmail ? (
              <Button variant="ghost" onClick={onChangeEmail}>
                Use a different email
              </Button>
            ) : null}
          </>
        }
      />
      <p className="text-muted-foreground text-center text-xs text-pretty">
        Nothing yet? Check your spam folder — links expire, so request a new one if it has been
        a while.
      </p>
    </div>
  )
}

export type VerifyEmailNoticeProps = React.ComponentProps<"div"> & {
  /** "pending" while the token is being checked, then the outcome. */
  status: "pending" | "success" | "error"
  email?: string
  continueHref?: string
  onResend?: () => void | Promise<void>
  error?: React.ReactNode
}

/**
 * The page Better Auth's verification link lands on. Drive `status` from the
 * result of your own `verifyEmail` call.
 */
function VerifyEmailNotice({
  className,
  status,
  email,
  continueHref,
  onResend,
  error,
  ...props
}: VerifyEmailNoticeProps) {
  if (status === "pending") {
    return (
      <div
        data-slot="verify-email"
        className={cn("flex flex-col items-center gap-4 py-8 text-center", className)}
        {...props}
      >
        <Spinner size="lg" label="Verifying your email" />
        <p className="text-muted-foreground text-sm">Verifying your email address…</p>
      </div>
    )
  }

  if (status === "success") {
    return (
      <div data-slot="verify-email" className={className} {...props}>
        <AuthNotice
          tone="success"
          icon={<ShieldCheckIcon />}
          title="Email verified"
          description={
            email ? (
              <>
                <strong>{email}</strong> is confirmed. You&rsquo;re all set.
              </>
            ) : (
              "Your address is confirmed. You're all set."
            )
          }
          actions={
            continueHref ? (
              <Button asChild>
                <a href={continueHref}>Continue</a>
              </Button>
            ) : null
          }
        />
      </div>
    )
  }

  return (
    <div data-slot="verify-email" className={className} {...props}>
      <AuthNotice
        tone="warning"
        icon={<MailWarningIcon />}
        title="We couldn't verify that link"
        description={
          error ?? "The link may have expired or already been used. Request a new one below."
        }
        actions={
          onResend ? (
            <Button variant="outline" onClick={() => void onResend()}>
              Send a new link
            </Button>
          ) : null
        }
      />
    </div>
  )
}

export { AuthNotice, CheckEmail, VerifyEmailNotice }
