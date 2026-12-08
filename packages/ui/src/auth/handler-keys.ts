import type { BetterAuthHandlers } from "./better-auth"

/**
 * Every handler `createBetterAuthHandlers` returns.
 *
 * The documented pattern is to spread the whole handler set onto every auth
 * form, and each form uses only the handlers it needs. The rest must not reach
 * the root `<div>`, or React warns about unknown event handler props. Each form
 * passes its leftover props through `withoutAuthHandlers` for that reason.
 */
export const AUTH_HANDLER_KEYS = [
  "onSignIn",
  "onSignUp",
  "onMagicLink",
  "onSocial",
  "onRequestReset",
  "onResetPassword",
  "onResendVerification",
  "onVerifyTotp",
  "onSendTwoFactorOtp",
  "onVerifyTwoFactorOtp",
  "onVerifyBackupCode",
  "onEnableTwoFactor",
  "onDisableTwoFactor",
  "onGenerateBackupCodes",
  "onSendSignInCode",
  "onSignInWithCode",
  "onSendVerificationCode",
  "onVerifyEmailCode",
  "onRequestResetCode",
  "onResetPasswordWithCode",
] as const satisfies readonly (keyof BetterAuthHandlers)[]

export type AuthHandlerKey = (typeof AUTH_HANDLER_KEYS)[number]

// Fails to compile if the adapter grows a handler this list does not name, so a
// new handler cannot reintroduce the unknown-prop warning.
type Unlisted = Exclude<keyof BetterAuthHandlers, AuthHandlerKey>
const everyHandlerListed: [Unlisted] extends [never] ? true : Unlisted = true
void everyHandlerListed

/** `props` minus any auth handler the form it is spread onto did not take. */
export function withoutAuthHandlers<T extends object>(props: T): Omit<T, AuthHandlerKey> {
  const rest = { ...props } as Record<string, unknown>
  for (const key of AUTH_HANDLER_KEYS) delete rest[key]
  return rest as Omit<T, AuthHandlerKey>
}
