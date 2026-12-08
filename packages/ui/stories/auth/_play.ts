/** Small DOM helpers for play functions. Not shipped — these live outside `src`. */

/** Sets an input's value the way typing does, so React's `onChange` fires. */
export function fill(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
  setter?.call(input, value)
  input.dispatchEvent(new Event("input", { bubbles: true }))
}

/** Polls until `find` returns something, or throws after `ms`. */
export async function waitFor<T>(find: () => T | null | undefined, ms = 4000): Promise<T> {
  const until = Date.now() + ms
  for (;;) {
    const found = find()
    if (found) return found
    if (Date.now() > until) throw new Error("waitFor timed out")
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
}

/** The first button in `root` whose text is exactly `text`. */
export function button(root: ParentNode, text: string) {
  return [...root.querySelectorAll<HTMLButtonElement>("button")].find(
    (el) => el.textContent?.trim() === text
  )
}

/** Clicks the button with this text once it appears. */
export async function press(root: ParentNode, text: string) {
  const target = await waitFor(() => {
    const el = button(root, text)
    return el && !el.disabled ? el : null
  })
  target.click()
}

/** Types a password into the first password input once it appears. */
export async function typePassword(root: ParentNode, value: string) {
  fill(await waitFor(() => root.querySelector<HTMLInputElement>('input[type="password"]')), value)
}

/** Fills the one-time code input once it appears. */
export async function typeCode(root: ParentNode, value: string) {
  fill(
    await waitFor(() => root.querySelector<HTMLInputElement>('input[autocomplete="one-time-code"]')),
    value
  )
}

/**
 * Presses the social button for `provider`, whose handler rejects, and fails
 * the story unless: the pressed button shows a spinner while the other social
 * and submit buttons are disabled; then the alert shows `message` and has
 * focus, the buttons are enabled again, and no rejection went unhandled.
 */
export async function expectSocialFailure(root: HTMLElement, provider: string, message: string) {
  const unhandled: unknown[] = []
  const onUnhandled = (event: PromiseRejectionEvent) => unhandled.push(event.reason)
  window.addEventListener("unhandledrejection", onUnhandled)
  try {
    const pressed = await waitFor(() =>
      root.querySelector<HTMLButtonElement>(`button[data-provider="${provider}"]:not(:disabled)`)
    )
    const others = [
      ...root.querySelectorAll<HTMLButtonElement>('button[data-provider], button[type="submit"]'),
    ].filter((el) => el !== pressed)
    pressed.click()

    await waitFor(() => pressed.querySelector('[data-slot="spinner"]'))
    const enabled = others.filter((el) => !el.disabled)
    if (enabled.length > 0) {
      const names = enabled.map((el) => el.dataset.provider ?? el.textContent)
      throw new Error(`Still enabled while ${provider} runs: ${names.join(", ")}`)
    }

    const alert = await waitFor(() =>
      [...root.querySelectorAll<HTMLElement>('[data-slot="alert"]')].find((el) =>
        el.textContent?.includes(message)
      )
    )
    await waitFor(() => document.activeElement === alert)
    if (pressed.disabled || pressed.querySelector('[data-slot="spinner"]')) {
      throw new Error(`The ${provider} button is still pending after the failure`)
    }
    if (others.some((el) => el.disabled)) {
      throw new Error("Buttons stayed disabled after the failure")
    }

    // An unhandled rejection is reported in a later task, so give it one.
    await new Promise((resolve) => setTimeout(resolve, 100))
    if (unhandled.length > 0) throw new Error(`Unhandled rejection: ${String(unhandled[0])}`)
  } finally {
    window.removeEventListener("unhandledrejection", onUnhandled)
  }
}
