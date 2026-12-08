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
 *
 * The code handlers need a plugin each: `twoFactor()` and `twoFactorClient()`
 * for two-factor, `emailOTP()` and `emailOTPClient()` for emailed codes. A
 * handler whose plugin is missing throws "Two-factor is not enabled." or
 * "Email codes are not enabled." Codes are never logged and never put in a URL.
 */

import { SOCIAL_PROVIDERS, type SocialProviderId } from "./providers"

/** What Better Auth returns from every client call. */
type AuthResult = { data?: unknown; error?: { code?: string; message?: string } | null }

/**
 * A client call, typed as a method so a real client's narrower argument type
 * is accepted (method bivariance; see `BetterAuthClientLike`).
 */
type AuthCall = { call(args: Record<string, unknown>): Promise<AuthResult> }["call"]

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
    /** From the `emailOTPClient()` plugin. */
    emailOtp?(args: Record<string, unknown>): Promise<AuthResult>
  }
  signUp?: {
    email?(args: Record<string, unknown>): Promise<AuthResult>
  }
  /** Better Auth 1.2 and later. The only reset-request method from 1.4. */
  requestPasswordReset?(args: Record<string, unknown>): Promise<AuthResult>
  /**
   * The older name, removed in Better Auth 1.4. Used only when
   * `requestPasswordReset` is absent. With `emailOTPClient()` on Better Auth
   * 1.4 and later it is a namespace instead, holding `emailOtp`.
   */
  forgetPassword?: AuthCall | { emailOtp?(args: Record<string, unknown>): Promise<AuthResult> }
  resetPassword?(args: Record<string, unknown>): Promise<AuthResult>
  sendVerificationEmail?(args: Record<string, unknown>): Promise<AuthResult>
  /** The `twoFactorClient()` plugin. */
  twoFactor?: {
    enable?(args: Record<string, unknown>): Promise<AuthResult>
    disable?(args: Record<string, unknown>): Promise<AuthResult>
    verifyTotp?(args: Record<string, unknown>): Promise<AuthResult>
    sendOtp?(args: Record<string, unknown>): Promise<AuthResult>
    verifyOtp?(args: Record<string, unknown>): Promise<AuthResult>
    verifyBackupCode?(args: Record<string, unknown>): Promise<AuthResult>
    generateBackupCodes?(args: Record<string, unknown>): Promise<AuthResult>
  }
  /** The `emailOTPClient()` plugin. `signIn.emailOtp` comes with it. */
  emailOtp?: {
    sendVerificationOtp?(args: Record<string, unknown>): Promise<AuthResult>
    verifyEmail?(args: Record<string, unknown>): Promise<AuthResult>
    /** Better Auth 1.4 and later. */
    requestPasswordReset?(args: Record<string, unknown>): Promise<AuthResult>
    resetPassword?(args: Record<string, unknown>): Promise<AuthResult>
  }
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

/** `unwrap`, then the result's data, for the handlers that return some. */
function unwrapData(result: AuthResult | undefined): Record<string, unknown> {
  unwrap(result)
  const data = result?.data
  return data && typeof data === "object" ? (data as Record<string, unknown>) : {}
}

/**
 * Sending a code reports success for any valid email, so the form cannot be
 * used to test which addresses have accounts. Better Auth 1.7 already behaves
 * this way; older versions answer `USER_NOT_FOUND`, which is swallowed here.
 */
function unwrapSend(result: AuthResult | undefined): void {
  if (result?.error?.code === "USER_NOT_FOUND") return
  unwrap(result)
}

/**
 * Checking a code for an unknown address fails as a wrong code would, so the
 * answer says nothing about whether the account exists.
 */
function unwrapCode(result: AuthResult | undefined): void {
  if (result?.error?.code === "USER_NOT_FOUND") {
    throw Object.assign(new Error("Invalid OTP"), { code: "INVALID_OTP" })
  }
  unwrap(result)
}

/**
 * A backup code as Better Auth stores it. Spaces are dropped, and a 10-character
 * code typed without its hyphen gets it back (`abcde12345` becomes
 * `abcde-12345`), because the server compares codes exactly. Case is kept.
 */
function normaliseBackupCode(code: string): string {
  const compact = code.replace(/\s+/g, "")
  return /^[A-Za-z0-9]{10}$/.test(compact) ? `${compact.slice(0, 5)}-${compact.slice(5)}` : compact
}

const TWO_FACTOR_OFF = "Two-factor is not enabled. Add twoFactor() on the server and twoFactorClient() on the client."
const EMAIL_CODES_OFF = "Email codes are not enabled. Add emailOTP() on the server and emailOTPClient() on the client."

/** The backup codes in a result, or a throw when the server sent none. */
function backupCodesFrom(data: Record<string, unknown>): string[] {
  const codes = data.backupCodes
  if (!Array.isArray(codes)) throw new Error("The server returned no backup codes.")
  return codes.map(String)
}

/**
 * Build the handler props the auth forms expect from a Better Auth client.
 *
 * Spread the result straight onto `SignInForm`, `SignUpForm`,
 * `ForgotPasswordForm`, `ResetPasswordForm`, `TwoFactorForm` or
 * `TwoFactorSettings` — each picks out the handlers it needs and ignores the
 * rest.
 *
 * ```tsx
 * const authClient = createAuthClient({ plugins: [twoFactorClient(), emailOTPClient()] })
 * const handlers = createBetterAuthHandlers(authClient, { callbackURL: "/app" })
 *
 * <SignInForm {...handlers} methods={["password", "email-code"]} />
 * <TwoFactorForm {...handlers} methods={["totp", "otp", "backup"]} onVerified={() => router.push("/app")} />
 * ```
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
      const legacy = typeof client.forgetPassword === "function" ? client.forgetPassword : undefined
      const request = client.requestPasswordReset ?? legacy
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

    // --- two-factor challenge ----------------------------------------------

    /** Checks an authenticator app's code: at sign-in, and to confirm setup. */
    async onVerifyTotp({ code, trustDevice }: { code: string; trustDevice?: boolean }) {
      if (!client.twoFactor?.verifyTotp) throw new Error(TWO_FACTOR_OFF)
      unwrap(await client.twoFactor.verifyTotp({ code, trustDevice }))
    },

    /** Emails a two-factor code to the person signing in. */
    async onSendTwoFactorOtp() {
      if (!client.twoFactor?.sendOtp) throw new Error(TWO_FACTOR_OFF)
      unwrap(await client.twoFactor.sendOtp({}))
    },

    async onVerifyTwoFactorOtp({ code, trustDevice }: { code: string; trustDevice?: boolean }) {
      if (!client.twoFactor?.verifyOtp) throw new Error(TWO_FACTOR_OFF)
      unwrap(await client.twoFactor.verifyOtp({ code, trustDevice }))
    },

    async onVerifyBackupCode({ code, trustDevice }: { code: string; trustDevice?: boolean }) {
      if (!client.twoFactor?.verifyBackupCode) throw new Error(TWO_FACTOR_OFF)
      unwrap(
        await client.twoFactor.verifyBackupCode({ code: normaliseBackupCode(code), trustDevice })
      )
    },

    // --- two-factor setup --------------------------------------------------

    /** Starts setup. Two-factor is on once `onVerifyTotp` confirms a first code. */
    async onEnableTwoFactor({
      password,
    }: {
      password: string
    }): Promise<{ totpURI: string; backupCodes: string[] }> {
      if (!client.twoFactor?.enable) throw new Error(TWO_FACTOR_OFF)
      const data = unwrapData(await client.twoFactor.enable({ password }))
      if (typeof data.totpURI !== "string") throw new Error("The server returned no TOTP URI.")
      return { totpURI: data.totpURI, backupCodes: backupCodesFrom(data) }
    },

    async onDisableTwoFactor({ password }: { password: string }) {
      if (!client.twoFactor?.disable) throw new Error(TWO_FACTOR_OFF)
      unwrap(await client.twoFactor.disable({ password }))
    },

    /** Replaces every backup code. The old ones stop working. */
    async onGenerateBackupCodes({
      password,
    }: {
      password: string
    }): Promise<{ backupCodes: string[] }> {
      if (!client.twoFactor?.generateBackupCodes) throw new Error(TWO_FACTOR_OFF)
      const data = unwrapData(await client.twoFactor.generateBackupCodes({ password }))
      return { backupCodes: backupCodesFrom(data) }
    },

    // --- emailed codes -----------------------------------------------------

    async onSendSignInCode({ email }: { email: string }) {
      if (!client.emailOtp?.sendVerificationOtp) throw new Error(EMAIL_CODES_OFF)
      unwrapSend(await client.emailOtp.sendVerificationOtp({ email, type: "sign-in" }))
    },

    async onSignInWithCode({ email, code }: { email: string; code: string }) {
      if (!client.signIn?.emailOtp) throw new Error(EMAIL_CODES_OFF)
      unwrapCode(await client.signIn.emailOtp({ email, otp: code }))
    },

    async onSendVerificationCode({ email }: { email: string }) {
      if (!client.emailOtp?.sendVerificationOtp) throw new Error(EMAIL_CODES_OFF)
      unwrapSend(
        await client.emailOtp.sendVerificationOtp({ email, type: "email-verification" })
      )
    },

    async onVerifyEmailCode({ email, code }: { email: string; code: string }) {
      if (!client.emailOtp?.verifyEmail) throw new Error(EMAIL_CODES_OFF)
      unwrapCode(await client.emailOtp.verifyEmail({ email, otp: code }))
    },

    async onRequestResetCode({ email }: { email: string }) {
      if (!client.emailOtp?.requestPasswordReset) throw new Error(EMAIL_CODES_OFF)
      unwrapSend(await client.emailOtp.requestPasswordReset({ email }))
    },

    async onResetPasswordWithCode({
      email,
      code,
      password,
    }: {
      email: string
      code: string
      password: string
    }) {
      if (!client.emailOtp?.resetPassword) throw new Error(EMAIL_CODES_OFF)
      unwrapCode(await client.emailOtp.resetPassword({ email, otp: code, password }))
    },
  }
}

export type BetterAuthHandlers = ReturnType<typeof createBetterAuthHandlers>
