"use client"

import * as React from "react"

import { cn } from "../lib/utils"
import { Alert, AlertDescription } from "../components/alert"
import { Button } from "../components/button"
import { Field, FieldControl, FieldDescription, FieldLabel } from "../components/field"
import { InputOTP } from "../components/input-otp"
import { Spinner } from "../components/spinner"
import { errorMessage } from "./errors"
import { withoutAuthHandlers } from "./handler-keys"

/**
 * A resend button's countdown. `start()` begins a wait of `seconds`; `left` is
 * the time still to go, 0 when resending is allowed again.
 */
export function useResendCooldown(seconds: number, startNow = false) {
  const [left, setLeft] = React.useState(startNow ? seconds : 0)

  React.useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])

  const start = React.useCallback(() => setLeft(seconds), [seconds])
  return { left, start }
}

/** What a code screen is for. It changes the copy. */
export type VerifyCodeKind = "sign-in" | "verification" | "reset"

export type VerifyCodeFormProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  /** What the code is for. Default `"sign-in"`. */
  kind?: VerifyCodeKind
  /** The address the code went to. Shown so a typo is obvious. */
  email?: string
  /** Checks the code. Throw to show an error; the field is then cleared and refocused. */
  onVerify?: (values: { code: string }) => void | Promise<void>
  /** Sends a new code. The button then waits `resendCooldown` seconds. */
  onResend?: () => void | Promise<void>
  /**
   * Seconds before the resend button works, counted from when the form
   * appears, because a code was just sent, and again after every resend.
   * Default 30.
   */
  resendCooldown?: number
  /** "Use a different email", as a button. */
  onChangeEmail?: () => void
  /** "Use a different email", as a link. Used instead of `onChangeEmail` when both are set. */
  changeEmailHref?: string
  /** A server error to show without throwing. */
  error?: React.ReactNode
  /** Characters in the code. Default 6. Keep it in step with the server's `otpLength`. */
  length?: number
}

const COPY: Record<VerifyCodeKind, { label: string; action: string; done: string }> = {
  "sign-in": { label: "Sign-in code", action: "Sign in", done: "You're signed in." },
  verification: {
    label: "Verification code",
    action: "Verify email",
    done: "Your email address is confirmed.",
  },
  reset: { label: "Reset code", action: "Continue", done: "Code accepted." },
}

/** Where the code went, by kind. A reset never confirms that the account exists. */
function sentTo(kind: VerifyCodeKind, email?: string): React.ReactNode {
  const address = email ? <strong className="text-foreground font-medium">{email}</strong> : null
  switch (kind) {
    case "sign-in":
      return address ? <>We&rsquo;ve sent a sign-in code to {address}.</> : "We've emailed you a sign-in code."
    case "verification":
      return address ? (
        <>We&rsquo;ve sent a code to {address} to confirm it&rsquo;s yours.</>
      ) : (
        "We've emailed you a code to confirm your address."
      )
    case "reset":
      return address ? (
        <>If an account exists for {address}, we&rsquo;ve emailed it a code.</>
      ) : (
        "If an account exists for that address, we've emailed it a code."
      )
  }
}

/**
 * The "enter the code we emailed you" screen, for signing in, verifying an
 * email address or resetting a password with a one-time code. `SignInForm`
 * shows it for `methods={["email-code"]}`; use it yourself for the code screens
 * you build.
 *
 * ```tsx
 * <VerifyCodeForm
 *   kind="verification"
 *   email={email}
 *   onVerify={async ({ code }) => {
 *     await handlers.onVerifyEmailCode({ email, code })
 *     router.push("/app")
 *   }}
 *   onResend={() => handlers.onSendVerificationCode({ email })}
 *   changeEmailHref="/sign-up"
 * />
 * ```
 *
 * The code submits itself once every slot is filled. A refused code clears
 * the field, refocuses it and shows the error above it, so the code is never
 * kept after a failed attempt. The resend button waits `resendCooldown`
 * seconds, from the moment the form appears and after every resend.
 */
function VerifyCodeForm({
  className,
  kind = "sign-in",
  email,
  onVerify,
  onResend,
  resendCooldown = 30,
  onChangeEmail,
  changeEmailHref,
  error,
  length = 6,
  ...props
}: VerifyCodeFormProps) {
  const domProps = withoutAuthHandlers(props)
  const copy = COPY[kind]
  const [code, setCode] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [sending, setSending] = React.useState(false)
  const [failure, setFailure] = React.useState<string | null>(null)
  const [done, setDone] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)
  const { left: cooldownLeft, start: startCooldown } = useResendCooldown(resendCooldown, true)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const pending = React.useRef(false)

  async function verify(value: string) {
    if (pending.current || value.length !== length) return
    pending.current = true
    setBusy(true)
    setFailure(null)
    setNotice(null)
    try {
      await onVerify?.({ code: value })
      setDone(true)
    } catch (cause) {
      setFailure(errorMessage(cause))
      setCode("")
      // After the re-render that re-enables the button and clears the slots.
      requestAnimationFrame(() => inputRef.current?.focus())
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  async function resend() {
    setSending(true)
    setFailure(null)
    setNotice(null)
    try {
      await onResend?.()
      startCooldown()
      setNotice("We've sent a new code. Any earlier code no longer works.")
      inputRef.current?.focus()
    } catch (cause) {
      setFailure(errorMessage(cause))
    } finally {
      setSending(false)
    }
  }

  const shownError = error ?? failure

  if (done) {
    return (
      <div data-slot="verify-code-form" className={cn("flex flex-col gap-4", className)} {...domProps}>
        <Alert variant="success">
          <AlertDescription>{copy.done}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div data-slot="verify-code-form" className={cn("flex flex-col gap-6", className)} {...domProps}>
      {shownError ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{shownError}</AlertDescription>
        </Alert>
      ) : notice ? (
        <Alert variant="success" role="status">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}

      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          void verify(code)
        }}
      >
        <Field invalid={Boolean(shownError)}>
          <FieldLabel>{copy.label}</FieldLabel>
          <FieldControl>
            <InputOTP
              ref={inputRef}
              length={length}
              value={code}
              onValueChange={setCode}
              onComplete={(value) => void verify(value)}
              autoFocus
            />
          </FieldControl>
          <FieldDescription>
            {sentTo(kind, email)} It expires in a few minutes.
          </FieldDescription>
        </Field>

        <Button type="submit" disabled={busy || code.length !== length}>
          {busy ? <Spinner className="text-current" /> : null}
          {copy.action}
        </Button>
      </form>

      {onResend || changeEmailHref || onChangeEmail ? (
        <div className="flex flex-col gap-2">
          {onResend ? (
            <Button
              type="button"
              variant="outline"
              onClick={resend}
              disabled={sending || cooldownLeft > 0}
            >
              {sending ? <Spinner className="text-current" /> : null}
              {cooldownLeft > 0 ? `Resend code in ${cooldownLeft}s` : "Resend code"}
            </Button>
          ) : null}
          {changeEmailHref ? (
            <Button variant="ghost" asChild>
              <a href={changeEmailHref}>Use a different email</a>
            </Button>
          ) : onChangeEmail ? (
            <Button type="button" variant="ghost" onClick={onChangeEmail}>
              Use a different email
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export { VerifyCodeForm }
