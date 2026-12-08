"use client"

import * as React from "react"

import { cn } from "../lib/utils"
import { Alert, AlertDescription } from "../components/alert"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../components/alert-dialog"
import { Button } from "../components/button"
import { CopyButton } from "../components/copy-button"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "../components/field"
import { InputOTP } from "../components/input-otp"
import { QRCode } from "../components/qr-code"
import { SettingsRow, SettingsSection } from "../components/settings-section"
import { Spinner } from "../components/spinner"
import { StatusDot } from "../components/status-dot"
import { BackupCodes } from "./backup-codes"
import { errorMessage } from "./errors"
import { withoutAuthHandlers } from "./handler-keys"
import { PasswordField } from "./password-field"

/** What turning two-factor on returns: the authenticator app's URI and the first backup codes. */
export type TwoFactorSetup = { totpURI: string; backupCodes: string[] }

/** What regenerating backup codes returns. */
export type BackupCodesResult = { backupCodes: string[] }

export type TwoFactorSettingsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Whether two-factor is on for this account now. */
  enabled: boolean
  /** Starts setup with the person's password. Returns the TOTP URI and the first backup codes. */
  onEnableTwoFactor?: (values: { password: string }) => Promise<TwoFactorSetup>
  /** Confirms setup with a first code from the authenticator app. */
  onVerifyTotp?: (values: { code: string }) => void | Promise<void>
  /** Turns two-factor off. */
  onDisableTwoFactor?: (values: { password: string }) => void | Promise<void>
  /** Replaces the backup codes. Returns the new ones. */
  onGenerateBackupCodes?: (values: { password: string }) => Promise<BackupCodesResult>
  /** Called when setup finishes (`true`) or two-factor is turned off (`false`). */
  onEnabledChange?: (enabled: boolean) => void
  /** The sections' heading level. Default `h2`; pass `"h3"` inside a tab whose heading is an `h2`. */
  as?: "h2" | "h3" | "h4"
  /** Digits in a code. Default 6. Keep it in step with the server's `digits`. */
  length?: number
  /** The name of the downloaded backup-codes file. Default `"backup-codes.txt"`. */
  backupCodesFilename?: string
}

type Step =
  | { name: "idle" }
  | { name: "enable-password" }
  | { name: "scan"; totpURI: string; backupCodes: string[] }
  | { name: "enable-codes"; backupCodes: string[] }
  | { name: "regenerate-password" }
  | { name: "regenerate-codes"; backupCodes: string[] }

/** In settings the person is signed in, so a wrong password can say so plainly. */
function settingsError(cause: unknown): string {
  const code = (cause as { code?: unknown } | null)?.code
  if (code === "INVALID_PASSWORD" || code === "INVALID_EMAIL_OR_PASSWORD") {
    return "That password isn't right. Try again."
  }
  return errorMessage(cause)
}

/** The base32 secret in an `otpauth://` URI, or `""` when there is none. */
function secretFrom(totpURI: string): string {
  try {
    return new URL(totpURI).searchParams.get("secret") ?? ""
  } catch {
    return ""
  }
}

/** A secret in groups of four, so it can be typed in by hand. */
const groupSecret = (secret: string) => secret.replace(/(.{4})(?=.)/g, "$1 ")

/** A password prompt, inline in the section or in the turn-off dialog. */
function PasswordStep({
  description,
  submitLabel,
  destructive,
  onSubmit,
  onCancel,
  cancel,
}: {
  description: React.ReactNode
  submitLabel: string
  destructive?: boolean
  onSubmit: (password: string) => Promise<void>
  onCancel?: () => void
  /** Rendered instead of a plain Cancel button, such as `AlertDialogCancel`. */
  cancel?: React.ReactNode
}) {
  const [password, setPassword] = React.useState("")
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!password) {
      setProblem("Enter your password.")
      return
    }
    setBusy(true)
    setProblem(null)
    try {
      await onSubmit(password)
    } catch (cause) {
      setProblem(settingsError(cause))
      setPassword("")
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field>
        <FieldLabel>Password</FieldLabel>
        <FieldControl>
          <PasswordField
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
          />
        </FieldControl>
        <FieldDescription>{description}</FieldDescription>
        <FieldError>{problem}</FieldError>
      </Field>
      <div className="flex flex-wrap justify-end gap-2">
        {cancel ??
          (onCancel ? (
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          ) : null)}
        <Button type="submit" size="sm" variant={destructive ? "destructive" : "default"} disabled={busy}>
          {busy ? <Spinner className="text-current" /> : null}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

/** Step 2 of setup: scan the code, or type the secret, then confirm a first code. */
function ScanStep({
  totpURI,
  length,
  onVerify,
  onCancel,
}: {
  totpURI: string
  length: number
  onVerify: (code: string) => Promise<void>
  onCancel: () => void
}) {
  const secret = secretFrom(totpURI)
  const [code, setCode] = React.useState("")
  const [problem, setProblem] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const pending = React.useRef(false)

  async function verify(value: string) {
    if (pending.current || value.length !== length) return
    pending.current = true
    setBusy(true)
    setProblem(null)
    try {
      await onVerify(value)
    } catch (cause) {
      setProblem(errorMessage(cause))
      setCode("")
      requestAnimationFrame(() => inputRef.current?.focus())
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <ol className="text-muted-foreground list-decimal space-y-1 pl-5 text-sm">
        <li>Open your authenticator app and add an account.</li>
        <li>Scan the QR code, or type in the key below it.</li>
        <li>Enter the {length}-digit code the app shows.</li>
      </ol>

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <QRCode value={totpURI} size={176} aria-label="QR code for your authenticator app" />
        {secret ? (
          <div className="min-w-0 space-y-1.5">
            <p className="text-foreground text-sm font-medium">Can&rsquo;t scan it?</p>
            <p className="text-muted-foreground text-sm">Type this key into the app instead.</p>
            <div className="flex items-center gap-1">
              <code className="bg-muted text-foreground rounded-md px-2 py-1 font-mono text-sm break-words">
                {groupSecret(secret)}
              </code>
              <CopyButton value={secret} label="Copy key" copiedLabel="Key copied" />
            </div>
          </div>
        ) : null}
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          void verify(code)
        }}
      >
        <Field>
          <FieldLabel>Code from the app</FieldLabel>
          <FieldControl>
            <InputOTP
              ref={inputRef}
              length={length}
              value={code}
              onValueChange={setCode}
              onComplete={(value) => void verify(value)}
            />
          </FieldControl>
          <FieldError>{problem}</FieldError>
        </Field>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={busy || code.length !== length}>
            {busy ? <Spinner className="text-current" /> : null}
            Turn on
          </Button>
        </div>
      </form>
    </div>
  )
}

/**
 * Two-factor in an account's security settings: turn it on with an
 * authenticator app, regenerate the backup codes, and turn it off.
 *
 * ```tsx
 * const handlers = createBetterAuthHandlers(authClient)
 *
 * <TwoFactorSettings
 *   {...handlers}
 *   enabled={session.user.twoFactorEnabled}
 *   onEnabledChange={() => router.refresh()}
 * />
 * ```
 *
 * Off, it shows "Turn on two-factor". That asks for the password, because
 * Better Auth's `enable` requires it, then shows a QR code, the secret as text
 * with a copy button, and a code input to confirm a first code. Then it shows
 * the backup codes, and "Done" stays disabled until the person ticks "I have
 * saved these codes".
 *
 * On, it offers "Regenerate backup codes" (password, then the new codes) and,
 * in a `variant="danger"` section, "Turn off two-factor" (password, in an
 * `AlertDialog`).
 *
 * `enabled` is the state on the server, read from the session. A change to it
 * is followed whenever no flow is in progress, so a session refetch part-way
 * through setup does not skip the backup codes. It renders one
 * `SettingsSection`, or two when two-factor is on; each title is an `h2`
 * unless you pass `as`.
 */
function TwoFactorSettings({
  className,
  enabled,
  onEnableTwoFactor,
  onVerifyTotp,
  onDisableTwoFactor,
  onGenerateBackupCodes,
  onEnabledChange,
  as = "h2",
  length = 6,
  backupCodesFilename,
  ...props
}: TwoFactorSettingsProps) {
  const domProps = withoutAuthHandlers(props)
  const [on, setOn] = React.useState(enabled)
  const [step, setStep] = React.useState<Step>({ name: "idle" })
  const [confirmOff, setConfirmOff] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)

  // A new `enabled` from the server is followed, except in the middle of a
  // flow: confirming the first code turns two-factor on at the server, and a
  // session refetch then must not skip the backup codes still to be shown.
  const stepRef = React.useRef(step)
  stepRef.current = step
  React.useEffect(() => {
    if (stepRef.current.name === "idle") setOn(enabled)
  }, [enabled])

  const reset = () => setStep({ name: "idle" })

  function finishSetup() {
    setOn(true)
    reset()
    setNotice("Two-factor is on. You'll be asked for a code when you sign in.")
    onEnabledChange?.(true)
  }

  const status = (
    <span className="text-foreground inline-flex items-center gap-2 text-sm font-medium">
      <StatusDot variant={on ? "success" : "muted"} />
      {on ? "On" : "Off"}
    </span>
  )

  let body: React.ReactNode
  switch (step.name) {
    case "enable-password":
      body = (
        <PasswordStep
          description="Confirm it's you to start setting up two-factor."
          submitLabel="Continue"
          onCancel={reset}
          onSubmit={async (password) => {
            const result = await onEnableTwoFactor?.({ password })
            if (!result) throw new Error("Two-factor is not enabled.")
            setStep({ name: "scan", ...result })
          }}
        />
      )
      break
    case "scan":
      body = (
        <ScanStep
          totpURI={step.totpURI}
          length={length}
          onCancel={reset}
          onVerify={async (code) => {
            await onVerifyTotp?.({ code })
            setStep({ name: "enable-codes", backupCodes: step.backupCodes })
          }}
        />
      )
      break
    case "enable-codes":
    case "regenerate-codes":
      body = (
        <div className="flex flex-col gap-4">
          <p className="text-muted-foreground text-sm">
            {step.name === "enable-codes"
              ? "If you lose your authenticator app, a backup code signs you in instead."
              : "Your old backup codes no longer work. These replace them."}
          </p>
          <BackupCodes
            codes={step.backupCodes}
            filename={backupCodesFilename}
            onDone={
              step.name === "enable-codes"
                ? finishSetup
                : () => {
                    reset()
                    setNotice("Your new backup codes are saved.")
                  }
            }
          />
        </div>
      )
      break
    case "regenerate-password":
      body = (
        <PasswordStep
          description="Confirm it's you. Your current backup codes stop working once new ones are made."
          submitLabel="Regenerate codes"
          onCancel={reset}
          onSubmit={async (password) => {
            const result = await onGenerateBackupCodes?.({ password })
            if (!result) throw new Error("Two-factor is not enabled.")
            setStep({ name: "regenerate-codes", backupCodes: result.backupCodes })
          }}
        />
      )
      break
    default:
      body = on ? (
        <div>
          <SettingsRow label="Status" description="A code is asked for after your password.">
            {status}
          </SettingsRow>
          <SettingsRow
            label="Backup codes"
            description="One-time codes for when you cannot use your authenticator app."
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setNotice(null)
                setStep({ name: "regenerate-password" })
              }}
            >
              Regenerate backup codes
            </Button>
          </SettingsRow>
        </div>
      ) : (
        <SettingsRow label="Status" description="Only your password is asked for when you sign in.">
          {status}
        </SettingsRow>
      )
  }

  return (
    <div data-slot="two-factor-settings" className={cn("flex flex-col gap-6", className)} {...domProps}>
      <SettingsSection
        as={as}
        title="Two-factor authentication"
        description="Ask for a code from an authenticator app as well as your password, so a stolen password is not enough to sign in."
        footer={
          !on && step.name === "idle" ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setNotice(null)
                setStep({ name: "enable-password" })
              }}
            >
              Turn on two-factor
            </Button>
          ) : undefined
        }
      >
        <div className="flex flex-col gap-4">
          {notice && step.name === "idle" ? (
            <Alert variant="success" role="status">
              <AlertDescription>{notice}</AlertDescription>
            </Alert>
          ) : null}
          {body}
        </div>
      </SettingsSection>

      {on ? (
        <SettingsSection
          as={as}
          variant="danger"
          title="Turn off two-factor"
          description="Your account will be protected by your password alone, and your backup codes will stop working."
          footer={
            <AlertDialog open={confirmOff} onOpenChange={setConfirmOff}>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="destructive" size="sm">
                  Turn off two-factor
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Turn off two-factor?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Anyone with your password will be able to sign in. You can turn it back on at
                    any time, with a new QR code and new backup codes.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <PasswordStep
                  description="Confirm it's you to turn off two-factor."
                  submitLabel="Turn off"
                  destructive
                  cancel={
                    <AlertDialogCancel type="button" size="sm">
                      Cancel
                    </AlertDialogCancel>
                  }
                  onSubmit={async (password) => {
                    await onDisableTwoFactor?.({ password })
                    setConfirmOff(false)
                    setOn(false)
                    reset()
                    setNotice("Two-factor is off.")
                    onEnabledChange?.(false)
                  }}
                />
              </AlertDialogContent>
            </AlertDialog>
          }
        >
          <p className="text-muted-foreground text-sm">
            You will need your password to turn it off.
          </p>
        </SettingsSection>
      ) : null}
    </div>
  )
}

export { TwoFactorSettings }
