"use client"

import * as React from "react"

import { cn } from "../lib/utils"
import { Alert, AlertDescription } from "../components/alert"
import { Button } from "../components/button"
import { Checkbox } from "../components/checkbox"
import { Field, FieldControl, FieldDescription, FieldLabel } from "../components/field"
import { Input } from "../components/input"
import { InputOTP } from "../components/input-otp"
import { Label } from "../components/label"
import { Spinner } from "../components/spinner"
import { errorMessage } from "./errors"
import { withoutAuthHandlers } from "./handler-keys"
import { useResendCooldown } from "./verify-code-form"

/**
 * A second factor. `"totp"` is an authenticator app, `"otp"` a code Better
 * Auth emails (its name for it), and `"backup"` one of the saved backup codes.
 */
export type TwoFactorMethod = "totp" | "otp" | "backup"

/** What every two-factor verify handler receives. */
export type TwoFactorVerifyValues = { code: string; trustDevice: boolean }

export type TwoFactorFormProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  /**
   * The methods to offer, in order. The first is shown, with links to switch
   * to the others. Default `["totp", "backup"]`.
   */
  methods?: TwoFactorMethod[]
  /** Checks an authenticator app's code. Throw to show an error. */
  onVerifyTotp?: (values: TwoFactorVerifyValues) => void | Promise<void>
  /** Emails a code. Called as soon as the emailed-code method is shown, and on resend. */
  onSendTwoFactorOtp?: () => void | Promise<void>
  /** Checks an emailed code. Throw to show an error. */
  onVerifyTwoFactorOtp?: (values: TwoFactorVerifyValues) => void | Promise<void>
  /** Checks a backup code, as typed. Throw to show an error. */
  onVerifyBackupCode?: (values: TwoFactorVerifyValues) => void | Promise<void>
  /** Called after a code is accepted, so the page can redirect. */
  onVerified?: () => void
  /** A server error to show without throwing. */
  error?: React.ReactNode
  /** "Sign in as someone else", back to the sign-in page. */
  signInHref?: string
  /** Seconds before an emailed code can be sent again. Default 30. */
  resendCooldown?: number
  /** Digits in a code. Default 6. Keep it in step with the server's `digits` and `otpLength`. */
  length?: number
}

const SWITCH_LABEL: Record<TwoFactorMethod, string> = {
  totp: "Use your authenticator app",
  otp: "Email me a code instead",
  backup: "Use a backup code",
}

/**
 * The screen after a password sign-in when two-factor is on: a code from an
 * authenticator app, an emailed code, or a backup code.
 *
 * ```tsx
 * const handlers = createBetterAuthHandlers(authClient)
 *
 * <TwoFactorForm
 *   {...handlers}
 *   methods={["totp", "otp", "backup"]}
 *   onVerified={() => router.push("/app")}
 *   signInHref="/sign-in"
 * />
 * ```
 *
 * The first method in `methods` is shown, with a link to each of the others.
 * Choosing the emailed code sends it at once; the resend button then waits
 * `resendCooldown` seconds. A code submits itself once every slot is filled. A
 * refused code clears the field, refocuses it and shows the error above it.
 * "Trust this device", unchecked by default, is passed to every verify handler
 * as `trustDevice`.
 *
 * Reading the methods is the page's job: Better Auth's `onTwoFactorRedirect`
 * reports them, and the page passes them in, as with the reset token.
 */
function TwoFactorForm({
  className,
  methods = ["totp", "backup"],
  onVerifyTotp,
  onSendTwoFactorOtp,
  onVerifyTwoFactorOtp,
  onVerifyBackupCode,
  onVerified,
  error,
  signInHref,
  resendCooldown = 30,
  length = 6,
  ...props
}: TwoFactorFormProps) {
  const domProps = withoutAuthHandlers(props)
  const offered = methods.length > 0 ? methods : (["totp"] as TwoFactorMethod[])
  const [method, setMethod] = React.useState<TwoFactorMethod>(offered[0]!)
  const [code, setCode] = React.useState("")
  const [trustDevice, setTrustDevice] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [sending, setSending] = React.useState(false)
  const [failure, setFailure] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  const { left: cooldownLeft, start: startCooldown } = useResendCooldown(resendCooldown)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const pending = React.useRef(false)
  const sentOnce = React.useRef(false)
  const trustId = React.useId()

  const send = React.useCallback(
    async (again: boolean) => {
      setSending(true)
      setFailure(null)
      setNotice(null)
      try {
        await onSendTwoFactorOtp?.()
        startCooldown()
        setNotice(
          again
            ? "We've sent a new code. Any earlier code no longer works."
            : "We've emailed you a code."
        )
      } catch (cause) {
        setFailure(errorMessage(cause))
      } finally {
        setSending(false)
      }
    },
    [onSendTwoFactorOtp, startCooldown]
  )

  // An emailed code is sent as soon as that method is shown, once. The ref
  // stops React's development double effect from sending two.
  React.useEffect(() => {
    if (method !== "otp" || sentOnce.current) return
    sentOnce.current = true
    void send(false)
  }, [method, send])

  function choose(next: TwoFactorMethod) {
    setMethod(next)
    setCode("")
    setFailure(null)
    setNotice(null)
    // Switching back to the emailed code sends a fresh one, unless the last
    // send is still inside its cooldown.
    if (next === "otp" && sentOnce.current && cooldownLeft <= 0) void send(true)
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  async function verify(value: string) {
    const ready = method === "backup" ? value.trim().length > 0 : value.length === length
    if (pending.current || !ready) return
    pending.current = true
    setBusy(true)
    setFailure(null)
    setNotice(null)
    const handler =
      method === "totp" ? onVerifyTotp : method === "otp" ? onVerifyTwoFactorOtp : onVerifyBackupCode
    try {
      await handler?.({ code: value, trustDevice })
      onVerified?.()
    } catch (cause) {
      setFailure(errorMessage(cause))
      setCode("")
      requestAnimationFrame(() => inputRef.current?.focus())
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  const shownError = error ?? failure
  const others = offered.filter((m) => m !== method)

  return (
    <div data-slot="two-factor-form" className={cn("flex flex-col gap-6", className)} {...domProps}>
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
        <Field invalid={Boolean(shownError)} key={method}>
          {method === "backup" ? (
            <>
              <FieldLabel>Backup code</FieldLabel>
              <FieldControl>
                <Input
                  ref={inputRef}
                  name="backupCode"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="xxxxx-xxxxx"
                  className="font-mono"
                  autoFocus
                />
              </FieldControl>
              <FieldDescription>
                Enter one of the backup codes you saved when you turned on two-factor. Each code
                works once.
              </FieldDescription>
            </>
          ) : (
            <>
              <FieldLabel>{method === "totp" ? "Authentication code" : "Emailed code"}</FieldLabel>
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
                {method === "totp"
                  ? `Open your authenticator app and enter the ${length}-digit code it shows for this account.`
                  : `Enter the ${length}-digit code we emailed you. It expires in a few minutes.`}
              </FieldDescription>
            </>
          )}
        </Field>

        <div className="flex items-center gap-2">
          <Checkbox
            id={trustId}
            checked={trustDevice}
            onCheckedChange={(checked) => setTrustDevice(checked === true)}
          />
          <Label htmlFor={trustId} className="font-normal">
            Trust this device
          </Label>
        </div>

        <Button
          type="submit"
          disabled={
            busy || (method === "backup" ? code.trim().length === 0 : code.length !== length)
          }
        >
          {busy ? <Spinner className="text-current" /> : null}
          Verify
        </Button>

        {method === "otp" ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => void send(true)}
            disabled={sending || cooldownLeft > 0}
          >
            {sending ? <Spinner className="text-current" /> : null}
            {cooldownLeft > 0 ? `Resend code in ${cooldownLeft}s` : "Resend code"}
          </Button>
        ) : null}
      </form>

      {others.length > 0 ? (
        <div className="flex flex-col items-center gap-1">
          {others.map((m) => (
            <Button key={m} type="button" variant="link" size="sm" onClick={() => choose(m)}>
              {SWITCH_LABEL[m]}
            </Button>
          ))}
        </div>
      ) : null}

      {signInHref ? (
        <p className="text-muted-foreground text-center text-sm">
          <a
            href={signInHref}
            className="text-brand focus-visible:ring-ring rounded-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            Sign in as someone else
          </a>
        </p>
      ) : null}
    </div>
  )
}

export { TwoFactorForm }
