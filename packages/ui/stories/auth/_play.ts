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
