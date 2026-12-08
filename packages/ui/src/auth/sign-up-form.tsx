"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"

import { cn } from "../lib/utils"
import { Alert, AlertDescription } from "../components/alert"
import { Button } from "../components/button"
import { Checkbox } from "../components/checkbox"
import {
  Form,
  FormControl,
  FormDescription,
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

export type SignUpMethod = "password" | "magic-link"

/**
 * Flatten a ReactNode to plain text.
 *
 * Needed because the terms label contains links, and a checkbox labelled by an
 * element with nested interactive content loses that content from its
 * accessible name — a screen reader hears "I agree to the and ." rather than
 * the actual sentence. We compute the full text and set it as `aria-label`.
 */
function nodeText(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(nodeText).join("")
  if (React.isValidElement(node)) {
    return nodeText((node.props as { children?: React.ReactNode }).children)
  }
  return ""
}

/** The form's fields. Which are *required* depends on the props; the shape does not. */
type SignUpValues = {
  name: string
  email: string
  password: string
  terms: boolean
}

export type SignUpFormProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  /** Default `["password"]`. With `["magic-link"]` alone, no password is collected. */
  methods?: SignUpMethod[]
  providers?: SocialProviderId[]
  onSignUp?: (values: {
    name: string
    email: string
    password: string
  }) => void | Promise<void>
  onMagicLink?: (values: { name: string; email: string }) => void | Promise<void>
  /** Social sign-up with one of `providers`. Throw to show an error. */
  onSocial?: SocialSignInHandler
  /**
   * Better Auth's `signUp.email` requires a name, so it is collected by default.
   * Set "hidden" only if your server supplies one.
   */
  nameField?: "required" | "optional" | "hidden"
  /** Minimum password length. Match your server's `minPasswordLength`. Default 8. */
  minPasswordLength?: number
  /** Require the terms checkbox. Pass the label content; omit to hide it. */
  terms?: React.ReactNode
  /**
   * Accessible name for the terms checkbox. Derived from `terms` by default —
   * override only if the flattened text reads badly out loud.
   */
  termsLabel?: string
  signInHref?: string
  error?: React.ReactNode
  defaultEmail?: string
}

/**
 * The sign-up screen's form.
 *
 * ```tsx
 * <SignUpForm
 *   {...createBetterAuthHandlers(authClient, { callbackURL: "/app" })}
 *   providers={["google", "microsoft"]}
 *   terms={<>I agree to the <a href="/terms">terms</a> and <a href="/privacy">privacy policy</a>.</>}
 *   signInHref="/sign-in"
 * />
 * ```
 *
 * Handlers may throw, `onSocial` included; the message is caught, shown in an
 * alert above the form, and focus moves to it. While a provider's sign-up
 * runs, its button shows a spinner and the other buttons are disabled.
 *
 * The password rule here is presentational. Enforce the real policy on the
 * server — Better Auth's `emailAndPassword.minPasswordLength` — and keep the
 * two in step via `minPasswordLength`.
 */
function SignUpForm({
  className,
  methods = ["password"],
  providers = [],
  onSignUp,
  onMagicLink,
  onSocial,
  nameField = "required",
  minPasswordLength = 8,
  terms,
  termsLabel,
  signInHref,
  error,
  defaultEmail = "",
  ...props
}: SignUpFormProps) {
  const domProps = withoutAuthHandlers(props)
  const withPassword = methods.includes("password")
  const withMagicLink = methods.includes("magic-link")
  const [linkSentTo, setLinkSentTo] = React.useState<string | null>(null)

  // The shape is fixed; only the *rules* vary with the props. Keeping the type
  // static means the fields below need no casts.
  const schema = React.useMemo(() => {
    const shape = {
      name:
        nameField === "required"
          ? z.string().min(1, "Enter your name.")
          : z.string().optional().default(""),
      email: z.string().min(1, "Enter your email address.").email("Enter a valid email address."),
      password: withPassword
        ? z
            .string()
            .min(minPasswordLength, `Use at least ${minPasswordLength} characters.`)
        : z.string().optional().default(""),
      // A literal `true` rather than a plain boolean, so an unticked box is a
      // validation failure rather than a silently-accepted `false`.
      terms: terms
        ? z.literal(true, { error: "You need to accept this to continue." })
        : z.boolean().optional().default(false),
    }
    return z.object(shape)
  }, [nameField, withPassword, minPasswordLength, terms])

  const form = useForm<SignUpValues>({
    resolver: zodResolver(schema) as Resolver<SignUpValues>,
    defaultValues: { name: "", email: defaultEmail, password: "", terms: false },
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

  async function submit(values: SignUpValues) {
    try {
      if (withPassword) {
        await onSignUp?.({ name: values.name, email: values.email, password: values.password })
      } else {
        await onMagicLink?.({ name: values.name, email: values.email })
        setLinkSentTo(values.email)
      }
    } catch (cause) {
      fail(cause)
    }
  }

  if (linkSentTo) {
    return (
      <div data-slot="sign-up-form" className={cn("flex flex-col gap-4", className)} {...domProps}>
        <Alert variant="success">
          <AlertDescription>
            We&rsquo;ve emailed a link to <strong>{linkSentTo}</strong>. Open it to finish
            creating your account.
          </AlertDescription>
        </Alert>
        <Button variant="ghost" onClick={() => setLinkSentTo(null)}>
          Use a different email
        </Button>
      </div>
    )
  }

  return (
    <div data-slot="sign-up-form" className={cn("flex flex-col gap-6", className)} {...domProps}>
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
            disabled={busy}
          />
          <AuthDivider />
        </>
      ) : null}

      <Form {...form}>
        <form
          onSubmit={(event) =>
            // A provider is signing up; Enter must not start a second sign-up.
            socialPending ? event.preventDefault() : form.handleSubmit(submit)(event)
          }
          className="flex flex-col gap-4"
        >
          {nameField !== "hidden" ? (
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Name{nameField === "optional" ? (
                      <span className="text-muted-foreground font-normal"> (optional)</span>
                    ) : null}
                  </FormLabel>
                  <FormControl>
                    <Input
                      autoComplete="name"
                      autoFocus
                      placeholder="Alex Morgan"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : null}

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
                    autoFocus={nameField === "hidden"}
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
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <PasswordField
                      strength
                      autoComplete="new-password"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>At least {minPasswordLength} characters.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : null}

          {terms ? (
            <FormField
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem className="space-y-0">
                  <div className="flex flex-row items-start gap-2">
                    <FormControl>
                      <Checkbox
                        className="mt-0.5"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        aria-label={termsLabel ?? nodeText(terms)}
                      />
                    </FormControl>
                    {/* `block` overrides Label's `flex gap-2` base, which would
                        otherwise space out the inline links in this rich text. */}
                    <FormLabel className="text-muted-foreground block text-sm leading-snug font-normal [&_a]:text-brand [&_a]:underline-offset-4 [&_a]:hover:underline">
                      {terms}
                    </FormLabel>
                  </div>
                  <FormMessage className="mt-1.5" />
                </FormItem>
              )}
            />
          ) : null}

          <Button type="submit" disabled={busy || socialPending}>
            {busy ? <Spinner className="text-current" /> : null}
            {withPassword ? "Create account" : "Email me a link"}
          </Button>

          {withPassword && withMagicLink ? (
            <Button
              type="button"
              variant="ghost"
              disabled={busy || socialPending}
              onClick={async () => {
                const ok = await form.trigger(["email", "name"])
                if (!ok) return
                const values = form.getValues()
                try {
                  await onMagicLink?.({ name: values.name, email: values.email })
                  setLinkSentTo(values.email)
                } catch (cause) {
                  fail(cause)
                }
              }}
            >
              Sign up without a password
            </Button>
          ) : null}
        </form>
      </Form>

      {signInHref ? (
        <p className="text-muted-foreground text-center text-sm">
          Already have an account?{" "}
          <a
            href={signInHref}
            className="text-brand focus-visible:ring-ring rounded-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            Sign in
          </a>
        </p>
      ) : null}
    </div>
  )
}

export { SignUpForm }
