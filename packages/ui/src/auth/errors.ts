/**
 * Turning auth failures into something a person can act on.
 *
 * Two rules govern the wording below:
 *
 * 1. **Never confirm whether an account exists.** "No account with that email"
 *    hands an attacker a working account-enumeration oracle. Sign-in failures
 *    say the same thing whether the email is unknown or the password is wrong,
 *    and a password reset always reports success.
 * 2. **Say what to do next.** "Invalid credentials" tells the person nothing.
 */

/** Better Auth's error codes, mapped to copy a person can act on. */
const MESSAGES: Record<string, string> = {
  // --- sign in -------------------------------------------------------------
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Check both and try again.",
  INVALID_PASSWORD: "That email and password don't match. Check both and try again.",
  USER_NOT_FOUND: "That email and password don't match. Check both and try again.",
  CREDENTIAL_ACCOUNT_NOT_FOUND:
    "That account was created with a social provider. Use the provider button above.",
  EMAIL_NOT_VERIFIED: "Verify your email address first — check your inbox for the link.",
  // --- sign up -------------------------------------------------------------
  USER_ALREADY_EXISTS: "An account with that email already exists. Try signing in instead.",
  PASSWORD_TOO_SHORT: "That password is too short.",
  PASSWORD_TOO_LONG: "That password is too long.",
  INVALID_EMAIL: "Enter a valid email address.",
  // --- tokens --------------------------------------------------------------
  INVALID_TOKEN: "That link is no longer valid. Request a new one.",
  TOKEN_EXPIRED: "That link has expired. Request a new one.",
  EXPIRED_TOKEN: "That link has expired. Request a new one.",
  // --- codes: two-factor and emailed ---------------------------------------
  // A wrong code clears the field, so each message says what to do next.
  INVALID_CODE: "That code isn't right. Check it and try again.",
  INVALID_OTP: "That code isn't right. Check it and try again.",
  OTP_NOT_FOUND: "That code isn't right. Request a new one and try again.",
  OTP_HAS_EXPIRED: "That code has expired. Request a new one.",
  OTP_EXPIRED: "That code has expired. Request a new one.",
  TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE: "Too many wrong codes. Request a new one.",
  TOO_MANY_ATTEMPTS: "Too many wrong codes. Request a new one.",
  ACCOUNT_TEMPORARILY_LOCKED:
    "Too many wrong codes, so sign-in is paused for this account. Try again in a few minutes.",
  INVALID_BACKUP_CODE:
    "That backup code isn't valid. Each code works only once, so try another from your list.",
  INVALID_TWO_FACTOR_COOKIE: "This sign-in has expired. Sign in again.",
  TWO_FACTOR_COOKIE: "This sign-in has expired. Sign in again.",
  TWO_FACTOR_NOT_ENABLED: "Two-factor isn't on for this account.",
  TOTP_NOT_ENABLED: "This account has no authenticator app set up. Use another method.",
  TOTP_ALREADY_ENABLED: "Two-factor is already on for this account.",
  TOTP_NOT_CONFIGURED: "Authenticator apps aren't available. Use another method.",
  OTP_NOT_ENABLED: "Emailed codes aren't available. Use another method.",
  OTP_NOT_CONFIGURED: "Emailed codes aren't available. Use another method.",
  BACKUP_CODES_NOT_ENABLED: "This account has no backup codes. Use another method.",
  // --- rate limiting -------------------------------------------------------
  TOO_MANY_REQUESTS: "Too many attempts. Wait a minute and try again.",
  RATE_LIMITED: "Too many attempts. Wait a minute and try again.",
  // --- social --------------------------------------------------------------
  ACCOUNT_NOT_LINKED:
    "That email is already registered with a different sign-in method. Use the one you signed up with.",
  SOCIAL_ACCOUNT_ALREADY_LINKED: "That account is already linked to another user.",
  PROVIDER_NOT_FOUND: "That sign-in provider isn't configured. Contact support.",
}

const FALLBACK = "Something went wrong. Try again."

/**
 * Best-effort friendly message for anything thrown by an auth handler.
 *
 * Recognises a Better Auth error code (on `.code`, or as the message itself),
 * a plain `Error`, and a bare string. Anything else becomes the generic
 * fallback rather than leaking an internal message into the UI.
 */
export function errorMessage(cause: unknown): string {
  if (typeof cause === "string") return MESSAGES[cause] ?? cause ?? FALLBACK

  if (cause && typeof cause === "object") {
    const record = cause as { code?: unknown; message?: unknown; statusText?: unknown }

    if (typeof record.code === "string" && MESSAGES[record.code]) {
      return MESSAGES[record.code]
    }
    if (typeof record.message === "string") {
      // Better Auth often puts the code in `message` when there is no `code`.
      const upper = record.message.toUpperCase().replace(/\s+/g, "_")
      if (MESSAGES[upper]) return MESSAGES[upper]
      if (record.message.trim()) return record.message
    }
    if (typeof record.statusText === "string" && record.statusText.trim()) {
      return record.statusText
    }
  }

  return FALLBACK
}

/** The message map, so an app can extend or translate it. */
export { MESSAGES as AUTH_ERROR_MESSAGES }
