"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { cn } from "../lib/utils"
import { Alert, AlertDescription } from "../components/alert"
import { Button } from "../components/button"
import { Checkbox } from "../components/checkbox"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../components/form"
import { Input } from "../components/input"
import { Spinner } from "../components/spinner"
import { PasswordField } from "./password-field"
import {
  AuthDivider,
  FOCUSED_ALERT,
  SocialButtons,
  focusAlert,
  type SocialSignInHandler,
} from "./social-buttons"
import type { SocialProviderId } from "./providers"
import { errorMessage } from "./errors"
import { withoutAuthHandlers } from "./handler-keys"
import { VerifyCodeForm } from "./verify-code-form"

export type SignInMethod = "password" | "magic-link" | "email-code"

export type SignInFormProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  /**
   * Which email methods to offer, in any combination. With a password, the
   * password field is present and each other method is a button beneath it,
   * such as "Email me a sign-in link instead". `"email-code"` emails a
   * one-time code, then asks for it in place of the form. Default
   * `["password"]`.
   */
  methods?: SignInMethod[]
  /** Social providers to offer above the email form. */
  providers?: SocialProviderId[]
  /** Email + password sign-in. Throw to show an error. */
  onSignIn?: (values: {
    email: string
    password: string
    rememberMe: boolean
  }) => void | Promise<void>
  /** Magic-link request. Throw to show an error. */
  onMagicLink?: (values: { email: string }) => void | Promise<void>
  /** Social sign-in with one of `providers`. Throw to show an error. */
  onSocial?: SocialSignInHandler
  /** Shown after a magic link is sent. Default is a short confirmation. */
  onMagicLinkSent?: (email: string) => void
  /** Emails a sign-in code, for `"email-code"`. Throw to show an error. */
  onSendSignInCode?: (values: { email: string }) => void | Promise<void>
  /** Signs in with the emailed code. Throw to show an error; redirect once it resolves. */
  onSignInWithCode?: (values: { email: string; code: string }) => void | Promise<void>
  /** Characters in an emailed code. Default 6. Keep it in step with the server's `otpLength`. */
  codeLength?: number
  /** Seconds before an emailed code can be sent again. Default 30. */
  resendCooldown?: number
  /** Offer "Remember me". Default true when password sign-in is on. */
  rememberMe?: boolean
  forgotPasswordHref?: string
  signUpHref?: string
  /** A server error you want rendered without throwing — e.g. from a URL param. */
  error?: React.ReactNode
  /** Prefill, for "we know who you are" flows. */
  defaultEmail?: string
}

const schema = z.object({
  email: z.string().min(1, "Enter your email address.").email("Enter a valid email address."),
  password: z.string(),
  rememberMe: z.boolean(),
})

type Values = z.infer<typeof schema>

/**
 * The sign-in screen's form: social providers, email + password, magic link, or
 * any combination.
 *
 * ```tsx
 * const handlers = createBetterAuthHandlers(authClient, { callbackURL: "/app" })
 *
 * <SignInForm
 *   {...handlers}
 *   methods={["password", "magic-link"]}
 *   providers={["google", "microsoft", "github"]}
 *   forgotPasswordHref="/forgot-password"
 *   signUpHref="/sign-up"
 * />
 * ```
 *
 * Handlers may throw, `onSocial` included; the message is caught, shown in an
 * alert above the form, and focus moves to it. While a provider's sign-in
 * runs, its button shows a spinner and the other buttons are disabled.
 * Nothing here talks to a network — wire it with the adapter or your own
 * callbacks.
 *
 * With `"email-code"`, the form asks for the email and calls
 * `onSendSignInCode`, then replaces itself with a `VerifyCodeForm`: the code
 * input, "Sent to …", "Use a different email" and a rate-limited resend.
 * Completing the code calls `onSignInWithCode`. Redirect in that handler once
 * it resolves, because Better Auth does not redirect after a code sign-in:
 *
 * ```tsx
 * <SignInForm
 *   {...handlers}
 *   methods={["password", "email-code"]}
 *   onSignInWithCode={async (values) => {
 *     await handlers.onSignInWithCode(values)
 *     router.push("/app")
 *   }}
 * />
 * ```
 */
function SignInForm({
  className,
  methods = ["password"],
  providers = [],
  onSignIn,
  onMagicLink,
  onSocial,
  onMagicLinkSent,
  onSendSignInCode,
  onSignInWithCode,
  codeLength = 6,
  resendCooldown = 30,
  rememberMe,
  forgotPasswordHref,
  signUpHref,
  error,
  defaultEmail = "",
  ...props
}: SignInFormProps) {
  const domProps = withoutAuthHandlers(props)
  const withPassword = methods.includes("password")
  const withMagicLink = methods.includes("magic-link")
  const withCode = methods.includes("email-code")
  const showRemember = rememberMe ?? withPassword
  const [linkSentTo, setLinkSentTo] = React.useState<string | null>(null)
  const [codeSentTo, setCodeSentTo] = React.useState<string | null>(null)
  const [sendingCode, setSendingCode] = React.useState(false)
  // The first email-only method is the form's main button; the rest are ghosts.
  const primary: SignInMethod | null = withPassword
    ? "password"
    : withMagicLink
      ? "magic-link"
      : withCode
        ? "email-code"
        : null

  const form = useForm<Values>({
    resolver: zodResolver(
      // Password is only required when it is actually being used to sign in.
      withPassword
        ? schema.extend({ password: z.string().min(1, "Enter your password.") })
        : schema
    ),
    defaultValues: { email: defaultEmail, password: "", rememberMe: false },
  })

  const [socialPending, setSocialPending] = React.useState(false)
  const alertRef = React.useRef<HTMLDivElement>(null)
  const busy = form.formState.isSubmitting
  const rootError = form.formState.errors.root?.message

  /** Shows a handler's failure in the alert above the form, and moves focus there. */
  function fail(cause: unknown) {
    form.setError("root", { message: errorMessage(cause) })
    focusAlert(alertRef)
  }

  /** Disables the email form while a provider runs. `SocialButtons` catches the throw. */
  async function social(provider: SocialProviderId) {
    form.clearErrors("root")
    setSocialPending(true)
    try {
      await onSocial?.(provider)
    } finally {
      setSocialPending(false)
    }
  }

  async function submitPassword(values: Values) {
    try {
      await onSignIn?.(values)
    } catch (cause) {
      fail(cause)
    }
  }

  async function submitMagicLink() {
    // The password field is irrelevant here, so validate the email alone.
    const ok = await form.trigger("email")
    if (!ok) return
    const email = form.getValues("email")
    try {
      await onMagicLink?.({ email })
      setLinkSentTo(email)
      onMagicLinkSent?.(email)
    } catch (cause) {
      fail(cause)
    }
  }

  async function submitCode() {
    const ok = await form.trigger("email")
    if (!ok) return
    const email = form.getValues("email")
    setSendingCode(true)
    try {
      await onSendSignInCode?.({ email })
      setCodeSentTo(email)
    } catch (cause) {
      fail(cause)
    } finally {
      setSendingCode(false)
    }
  }

  if (codeSentTo) {
    return (
      <div data-slot="sign-in-form" className={cn("flex flex-col gap-6", className)} {...domProps}>
        <VerifyCodeForm
          kind="sign-in"
          email={codeSentTo}
          length={codeLength}
          resendCooldown={resendCooldown}
          onVerify={({ code }) => onSignInWithCode?.({ email: codeSentTo, code })}
          onResend={() => onSendSignInCode?.({ email: codeSentTo })}
          onChangeEmail={() => {
            form.clearErrors("root")
            setCodeSentTo(null)
          }}
        />
      </div>
    )
  }

  if (linkSentTo) {
    return (
      <div data-slot="sign-in-form" className={cn("flex flex-col gap-4", className)} {...domProps}>
        <Alert variant="success">
          <AlertDescription>
            We&rsquo;ve emailed a sign-in link to <strong>{linkSentTo}</strong>. It expires
            shortly, so use it soon.
          </AlertDescription>
        </Alert>
        <Button variant="ghost" onClick={() => setLinkSentTo(null)}>
          Use a different email
        </Button>
      </div>
    )
  }

  return (
    <div data-slot="sign-in-form" className={cn("flex flex-col gap-6", className)} {...domProps}>
      {error || rootError ? (
        <Alert ref={alertRef} tabIndex={-1} variant="destructive" className={FOCUSED_ALERT}>
          {/* A handler's failure is newer than an `error` passed in, so it wins. */}
          <AlertDescription>{rootError ?? error}</AlertDescription>
        </Alert>
      ) : null}

      {providers.length > 0 ? (
        <>
          <SocialButtons
            providers={providers}
            onSocial={onSocial ? social : undefined}
            onError={fail}
            disabled={busy || sendingCode}
          />
          <AuthDivider />
        </>
      ) : null}

      <Form {...form}>
        <form
          onSubmit={(event) => {
            // A provider is signing in; Enter must not start a second sign-in.
            if (socialPending) return event.preventDefault()
            // Enter in the email field runs the main method, not only the password one.
            if (primary === "password" || primary === null) {
              return form.handleSubmit(submitPassword)(event)
            }
            event.preventDefault()
            void (primary === "magic-link" ? submitMagicLink() : submitCode())
          }}
          className="flex flex-col gap-4"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    autoFocus
                    placeholder="you@company.com"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {withPassword ? (
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between gap-2">
                    <FormLabel>Password</FormLabel>
                    {forgotPasswordHref ? (
                      <a
                        href={forgotPasswordHref}
                        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded-sm text-sm underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
                      >
                        Forgot password?
                      </a>
                    ) : null}
                  </div>
                  <FormControl>
                    <PasswordField autoComplete="current-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : null}

          {showRemember ? (
            <FormField
              control={form.control}
              name="rememberMe"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="font-normal">Remember me</FormLabel>
                </FormItem>
              )}
            />
          ) : null}

          {withPassword ? (
            <Button type="submit" disabled={busy || socialPending}>
              {busy ? <Spinner className="text-current" /> : null}
              Sign in
            </Button>
          ) : null}

          {withMagicLink ? (
            <Button
              type="button"
              variant={primary === "magic-link" ? "default" : "ghost"}
              onClick={submitMagicLink}
              disabled={busy || socialPending}
            >
              {busy && primary === "magic-link" ? <Spinner className="text-current" /> : null}
              {primary === "magic-link" ? "Email me a sign-in link" : "Email me a sign-in link instead"}
            </Button>
          ) : null}

          {withCode ? (
            <Button
              type="button"
              variant={primary === "email-code" ? "default" : "ghost"}
              onClick={submitCode}
              disabled={busy || sendingCode || socialPending}
            >
              {sendingCode ? <Spinner className="text-current" /> : null}
              {primary === "email-code" ? "Email me a sign-in code" : "Email me a code instead"}
            </Button>
          ) : null}
        </form>
      </Form>

      {signUpHref ? (
        <p className="text-muted-foreground text-center text-sm">
          Don&rsquo;t have an account?{" "}
          <a
            href={signUpHref}
            className="text-brand focus-visible:ring-ring rounded-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            Sign up
          </a>
        </p>
      ) : null}
    </div>
  )
}

export { SignInForm }
