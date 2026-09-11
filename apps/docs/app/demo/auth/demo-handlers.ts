"use client"

/**
 * Stand-in handlers so the demo routes are interactive without a database.
 *
 * A real app deletes this file and uses the adapter instead:
 *
 * ```ts
 * import { createAuthClient } from "better-auth/react"
 * import { magicLinkClient, genericOAuthClient } from "better-auth/client/plugins"
 * import { createBetterAuthHandlers } from "@glowitd/ui"
 *
 * export const authClient = createAuthClient({
 *   plugins: [magicLinkClient(), genericOAuthClient()],
 * })
 *
 * export const handlers = createBetterAuthHandlers(authClient, {
 *   callbackURL: "/",
 *   resetPasswordURL: "/auth/reset-password",
 * })
 * ```
 */

const delay = (ms = 800) => new Promise((resolve) => setTimeout(resolve, ms))

export const demoHandlers = {
  async onSignIn({ email }: { email: string; password: string; rememberMe: boolean }) {
    await delay()
    // Anything at example.com fails, so the error state is reachable in the demo.
    if (email.endsWith("@example.com")) {
      throw Object.assign(new Error("INVALID_EMAIL_OR_PASSWORD"), {
        code: "INVALID_EMAIL_OR_PASSWORD",
      })
    }
  },
  async onSignUp() {
    await delay()
  },
  async onMagicLink() {
    await delay()
  },
  async onSocial() {
    await delay(1400)
    throw new Error("This demo has no OAuth apps configured.")
  },
  async onRequestReset() {
    await delay()
  },
  async onResetPassword() {
    await delay()
  },
}
