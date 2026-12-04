"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { cn } from "../lib/utils"
import { Alert, AlertDescription } from "../components/alert"
import { Button } from "../components/button"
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
import { errorMessage } from "./errors"
import { withoutAuthHandlers } from "./handler-keys"

/* -------------------------------------------------------------------------
   ForgotPasswordForm
   ---------------------------------------------------------------------- */

export type ForgotPasswordFormProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  onRequestReset?: (values: { email: string }) => void | Promise<void>
  signInHref?: string
  error?: React.ReactNode
  defaultEmail?: string
}

const emailSchema = z.object({
  email: z.string().min(1, "Enter your email address.").email("Enter a valid email address."),
})

/**
 * "Send me a reset link."
 *
 * Reports success for **any** valid email, whether or not an account exists —
 * telling the visitor "no account with that email" would let anyone test which
 * addresses are registered. Better Auth's `requestPasswordReset` behaves the same way
 * on the server.
 */
function ForgotPasswordForm({
  className,
  onRequestReset,
  signInHref,
  error,
  defaultEmail = "",
  ...props
}: ForgotPasswordFormProps) {
  const domProps = withoutAuthHandlers(props)
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: defaultEmail },
  })
  const busy = form.formState.isSubmitting
  const rootError = form.formState.errors.root?.message

  async function submit(values: z.infer<typeof emailSchema>) {
    try {
      await onRequestReset?.(values)
      setSentTo(values.email)
    } catch (cause) {
      form.setError("root", { message: errorMessage(cause) })
    }
  }

  if (sentTo) {
    return (
      <div
        data-slot="forgot-password-form"
        className={cn("flex flex-col gap-4", className)}
        {...domProps}
      >
        <Alert variant="success">
          <AlertDescription>
            If an account exists for <strong>{sentTo}</strong>, a reset link is on its way.
            Check your spam folder if it doesn&rsquo;t arrive in a few minutes.
          </AlertDescription>
        </Alert>
        <Button variant="ghost" onClick={() => setSentTo(null)}>
          Use a different email
        </Button>
      </div>
    )
  }

  return (
    <div
      data-slot="forgot-password-form"
      className={cn("flex flex-col gap-6", className)}
      {...domProps}
    >
      {error || rootError ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{error ?? rootError}</AlertDescription>
        </Alert>
      ) : null}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-4">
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
          <Button type="submit" disabled={busy}>
            {busy ? <Spinner className="text-current" /> : null}
            Send reset link
          </Button>
        </form>
      </Form>

      {signInHref ? (
        <p className="text-muted-foreground text-center text-sm">
          Remembered it?{" "}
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

/* -------------------------------------------------------------------------
   ResetPasswordForm
   ---------------------------------------------------------------------- */

export type ResetPasswordFormProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  /** Called with the new password. The token comes from the URL — you pass it on. */
  onResetPassword?: (values: { password: string }) => void | Promise<void>
  minPasswordLength?: number
  /** Rendered when the token in the URL is missing or already rejected. */
  invalidToken?: boolean
  requestNewLinkHref?: string
  signInHref?: string
  error?: React.ReactNode
}

/**
 * "Choose a new password." Render it on the page Better Auth's reset link points
 * at; read the `token` query parameter yourself and pass it to `resetPassword`.
 *
 * ```tsx
 * const token = useSearchParams().get("token")
 * <ResetPasswordForm
 *   invalidToken={!token}
 *   onResetPassword={async ({ password }) => {
 *     const { error } = await authClient.resetPassword({ newPassword: password, token: token! })
 *     if (error) throw error
 *     router.push("/sign-in")
 *   }}
 * />
 * ```
 */
function ResetPasswordForm({
  className,
  onResetPassword,
  minPasswordLength = 8,
  invalidToken = false,
  requestNewLinkHref,
  signInHref,
  error,
  ...props
}: ResetPasswordFormProps) {
  const domProps = withoutAuthHandlers(props)
  const [done, setDone] = React.useState(false)

  const schema = React.useMemo(
    () =>
      z
        .object({
          password: z.string().min(minPasswordLength, `Use at least ${minPasswordLength} characters.`),
          confirm: z.string(),
        })
        .refine((values) => values.password === values.confirm, {
          message: "Both passwords need to match.",
          path: ["confirm"],
        }),
    [minPasswordLength]
  )

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  })
  const busy = form.formState.isSubmitting
  const rootError = form.formState.errors.root?.message

  if (invalidToken) {
    return (
      <div
        data-slot="reset-password-form"
        className={cn("flex flex-col gap-4", className)}
        {...domProps}
      >
        <Alert variant="destructive" role="alert">
          <AlertDescription>
            This reset link is invalid or has expired. Request a new one — links can only be
            used once.
          </AlertDescription>
        </Alert>
        {requestNewLinkHref ? (
          <Button asChild>
            <a href={requestNewLinkHref}>Request a new link</a>
          </Button>
        ) : null}
      </div>
    )
  }

  if (done) {
    return (
      <div
        data-slot="reset-password-form"
        className={cn("flex flex-col gap-4", className)}
        {...domProps}
      >
        <Alert variant="success">
          <AlertDescription>
            Your password has been changed. Any other sessions have been signed out.
          </AlertDescription>
        </Alert>
        {signInHref ? (
          <Button asChild>
            <a href={signInHref}>Sign in</a>
          </Button>
        ) : null}
      </div>
    )
  }

  return (
    <div
      data-slot="reset-password-form"
      className={cn("flex flex-col gap-6", className)}
      {...domProps}
    >
      {error || rootError ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{error ?? rootError}</AlertDescription>
        </Alert>
      ) : null}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(async (values) => {
            try {
              await onResetPassword?.({ password: values.password })
              setDone(true)
            } catch (cause) {
              form.setError("root", { message: errorMessage(cause) })
            }
          })}
          className="flex flex-col gap-4"
        >
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New password</FormLabel>
                <FormControl>
                  <PasswordField strength autoComplete="new-password" autoFocus {...field} />
                </FormControl>
                <FormDescription>At least {minPasswordLength} characters.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirm"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm new password</FormLabel>
                <FormControl>
                  <PasswordField autoComplete="new-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={busy}>
            {busy ? <Spinner className="text-current" /> : null}
            Change password
          </Button>
        </form>
      </Form>
    </div>
  )
}

export { ForgotPasswordForm, ResetPasswordForm }
