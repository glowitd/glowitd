import * as React from "react"

/** Story fixtures. Not shipped — these live outside `src`. */

export function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <span className="bg-primary size-3 rounded-sm" />
      <span className="font-mono text-sm font-semibold tracking-tight">glow</span>
    </span>
  )
}

/** Pretends to call a server: resolves after a beat, or rejects if you ask it to. */
export function fakeHandler(options: { fails?: string; ms?: number } = {}) {
  const { fails, ms = 900 } = options
  return async () => {
    await new Promise((resolve) => setTimeout(resolve, ms))
    if (fails) throw Object.assign(new Error(fails), { code: fails })
  }
}

/** A set of handlers that all succeed, for the happy-path stories. */
export const happyHandlers = {
  onSignIn: fakeHandler(),
  onSignUp: fakeHandler(),
  onMagicLink: fakeHandler(),
  onSocial: fakeHandler({ ms: 1400 }),
  onRequestReset: fakeHandler(),
  onResetPassword: fakeHandler(),
}
