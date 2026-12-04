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
import { AuthDivider, SocialButtons, type SocialSignInHandler } from "./social-buttons"
import type { SocialProviderId } from "./providers"
import { errorMessage } from "./errors"
import { withoutAuthHandlers } from "./handler-keys"

export type SignInMethod = "password" | "magic-link"

export type SignInFormProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  /**
   * Which email methods to offer. Both renders a tab-free toggle: the password
   * field is present, with a "Email me a link instead" button beneath it.
   * Default `["password"]`.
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
  onSocial?: SocialSignInHandler
  /** Shown after a magic link is sent. Default is a short confirmation. */
  onMagicLinkSent?: (email: string) => void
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
 * Handlers may throw; the message is caught and shown in an alert above the
 * form. Nothing here talks to a network — wire it with the adapter or your own
 * callbacks.
 */
function SignInForm({
  className,
  methods = ["password"],
  providers = [],
  onSignIn,
  onMagicLink,
  onSocial,
  onMagicLinkSent,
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
  const showRemember = rememberMe ?? withPassword
  const [linkSentTo, setLinkSentTo] = React.useState<string | null>(null)

  const form = useForm<Values>({
    resolver: zodResolver(
      // Password is only required when it is actually being used to sign in.
      withPassword
        ? schema.extend({ password: z.string().min(1, "Enter your password.") })
        : schema
    ),
    defaultValues: { email: defaultEmail, password: "", rememberMe: false },
  })

  const busy = form.formState.isSubmitting
  const rootError = form.formState.errors.root?.message

  async function submitPassword(values: Values) {
    try {
      await onSignIn?.(values)
    } catch (cause) {
      form.setError("root", { message: errorMessage(cause) })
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
      form.setError("root", { message: errorMessage(cause) })
    }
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
        <Alert variant="destructive" role="alert">
          <AlertDescription>{error ?? rootError}</AlertDescription>
        </Alert>
      ) : null}

      {providers.length > 0 ? (
        <>
          <SocialButtons providers={providers} onSocial={onSocial} disabled={busy} />
          <AuthDivider />
        </>
      ) : null}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitPassword)} className="flex flex-col gap-4">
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
            <Button type="submit" disabled={busy}>
              {busy ? <Spinner className="text-current" /> : null}
              Sign in
            </Button>
          ) : null}

          {withMagicLink ? (
            <Button
              type="button"
              variant={withPassword ? "ghost" : "default"}
              onClick={submitMagicLink}
              disabled={busy}
            >
              {busy && !withPassword ? <Spinner className="text-current" /> : null}
              {withPassword ? "Email me a sign-in link instead" : "Email me a sign-in link"}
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
