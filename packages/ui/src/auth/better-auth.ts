/**
 * The Better Auth adapter.
 *
 * The form components in this folder know nothing about Better Auth — they take
 * plain callbacks. This file is the one-line bridge:
 *
 * ```tsx
 * import { createAuthClient } from "better-auth/react"
 * import { magicLinkClient, genericOAuthClient } from "better-auth/client/plugins"
 * import { createBetterAuthHandlers, SignInForm } from "@glowitd/ui"
 *
 * const authClient = createAuthClient({ plugins: [magicLinkClient(), genericOAuthClient()] })
 * const handlers = createBetterAuthHandlers(authClient, { callbackURL: "/app" })
 *
 * <SignInForm {...handlers} methods={["password", "magic-link"]}
 *             providers={["google", "microsoft", "bitbucket"]} />
 * ```
 *
 * `@glowitd/ui` does not depend on `better-auth`. The client is accepted
 * structurally — anything with the right method shapes works, which is also why
 * it is trivial to mock in Storybook.
 *
 * Three behaviours worth knowing:
 *
 * - Better Auth **returns** `{ data, error }` rather than throwing. The forms
 *   expect a throw, so every wrapper here converts a returned `error` into one.
 * - **Bitbucket is not a native Better Auth provider.** It goes through the
 *   `genericOAuth` plugin and `signIn.oauth2({ providerId })`, not
 *   `signIn.social({ provider })`. This adapter routes it automatically; you
 *   still have to configure `genericOAuth` on the server and
 *   `genericOAuthClient()` on the client.
 * - **Password reset requests** call `requestPasswordReset`, and fall back to
 *   `forgetPassword` — its name before Better Auth 1.4 — on older clients, so
 *   they work from Better Auth 1.2 to 1.7.
 *
 * Generic OAuth providers, Bitbucket included, need Better Auth 1.2 to 1.6:
 * Better Auth 1.7 removed `genericOAuthClient` and `signIn.oauth2`, which that
 * route depends on.
 */

import { SOCIAL_PROVIDERS, type SocialProviderId } from "./providers"

/** What Better Auth returns from every client call. */
type AuthResult = { data?: unknown; error?: { code?: string; message?: string } | null }

/**
 * The subset of a Better Auth client this adapter uses. Every member is
 * optional: a project without the magic-link plugin simply gets no
 * `onMagicLink` handler back.
 *
 * Members are declared as methods on purpose. A real client's methods take
 * specific argument objects (`{ email, password, ... }`), and TypeScript only
 * accepts those against `Record<string, unknown>` under method bivariance; as
 * function-typed properties, `createBetterAuthHandlers(authClient)` would not
 * compile.
 */
export type BetterAuthClientLike = {
  signIn?: {
    email?(args: Record<string, unknown>): Promise<AuthResult>
    social?(args: Record<string, unknown>): Promise<AuthResult>
    magicLink?(args: Record<string, unknown>): Promise<AuthResult>
    oauth2?(args: Record<string, unknown>): Promise<AuthResult>
  }
  signUp?: {
    email?(args: Record<string, unknown>): Promise<AuthResult>
  }
  /** Better Auth 1.2 and later. The only reset-request method from 1.4. */
  requestPasswordReset?(args: Record<string, unknown>): Promise<AuthResult>
  /** The older name, removed in Better Auth 1.4. Used only when `requestPasswordReset` is absent. */
  forgetPassword?(args: Record<string, unknown>): Promise<AuthResult>
  resetPassword?(args: Record<string, unknown>): Promise<AuthResult>
  sendVerificationEmail?(args: Record<string, unknown>): Promise<AuthResult>
}

export type BetterAuthHandlerOptions = {
  /** Where to land after a successful sign-in or social redirect. */
  callbackURL?: string
  /** Where Better Auth's reset email should point. Default "/reset-password". */
  resetPasswordURL?: string
  /** Where a new user lands after verifying. Falls back to `callbackURL`. */
  newUserCallbackURL?: string
  /**
   * Provider ids to route through the `genericOAuth` plugin rather than
   * `signIn.social`. Bitbucket is included automatically; add your own here.
   */
  genericProviders?: SocialProviderId[]
  /** Reset token, when you are wiring `ResetPasswordForm`. Read it from the URL. */
  token?: string
}

/** Better Auth reports failure in the result; the forms expect a throw. */
function unwrap(result: AuthResult | undefined): void {
  if (result?.error) {
    const error = result.error
    throw Object.assign(new Error(error.message ?? error.code ?? "Request failed"), {
      code: error.code,
    })
  }
}

/**
 * Build the handler props the auth forms expect from a Better Auth client.
 *
 * Spread the result straight onto `SignInForm`, `SignUpForm`,
 * `ForgotPasswordForm` or `ResetPasswordForm` — each picks out the handlers it
 * needs and ignores the rest.
 */
export function createBetterAuthHandlers(
  client: BetterAuthClientLike,
  options: BetterAuthHandlerOptions = {}
) {
  const {
    callbackURL,
    resetPasswordURL = "/reset-password",
    newUserCallbackURL,
    genericProviders = [],
    token,
  } = options

  const generic = new Set<string>([
    ...genericProviders,
    // Anything the registry already knows needs the plugin.
    ...Object.values(SOCIAL_PROVIDERS)
      .filter((p) => p.generic)
      .map((p) => p.id),
  ])

  return {
    async onSignIn({
      email,
      password,
      rememberMe,
    }: {
      email: string
      password: string
      rememberMe: boolean
    }) {
      if (!client.signIn?.email) throw new Error("Email sign-in is not enabled.")
      unwrap(await client.signIn.email({ email, password, rememberMe, callbackURL }))
    },

    async onSignUp({ name, email, password }: { name: string; email: string; password: string }) {
      if (!client.signUp?.email) throw new Error("Email sign-up is not enabled.")
      unwrap(
        await client.signUp.email({
          name,
          email,
          password,
          callbackURL: newUserCallbackURL ?? callbackURL,
        })
      )
    },

    async onMagicLink({ email, name }: { email: string; name?: string }) {
      if (!client.signIn?.magicLink) {
        throw new Error(
          "Magic links are not enabled. Add magicLink() on the server and magicLinkClient() on the client."
        )
      }
      unwrap(
        await client.signIn.magicLink({
          email,
          ...(name ? { name } : null),
          callbackURL,
          newUserCallbackURL: newUserCallbackURL ?? callbackURL,
        })
      )
    },

    async onSocial(provider: SocialProviderId) {
      if (generic.has(provider)) {
        if (!client.signIn?.oauth2) {
          throw new Error(
            `${SOCIAL_PROVIDERS[provider].label} needs the genericOAuth plugin. Add genericOAuth() on the server and genericOAuthClient() on the client.`
          )
        }
        unwrap(await client.signIn.oauth2({ providerId: provider, callbackURL }))
        return
      }
      if (!client.signIn?.social) throw new Error("Social sign-in is not enabled.")
      unwrap(await client.signIn.social({ provider, callbackURL }))
    },

    async onRequestReset({ email }: { email: string }) {
      // Renamed in Better Auth: `forgetPassword` was removed in 1.4.
      const request = client.requestPasswordReset ?? client.forgetPassword
      if (!request) throw new Error("Password reset is not enabled.")
      unwrap(await request({ email, redirectTo: resetPasswordURL }))
    },

    async onResetPassword({ password }: { password: string }) {
      if (!client.resetPassword) throw new Error("Password reset is not enabled.")
      if (!token) {
        throw new Error("Missing reset token. Pass `token` from the URL into the handler options.")
      }
      unwrap(await client.resetPassword({ newPassword: password, token }))
    },

    async onResendVerification({ email }: { email: string }) {
      if (!client.sendVerificationEmail) throw new Error("Email verification is not enabled.")
      unwrap(await client.sendVerificationEmail({ email, callbackURL }))
    },
  }
}

export type BetterAuthHandlers = ReturnType<typeof createBetterAuthHandlers>
