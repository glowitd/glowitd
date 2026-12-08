"use client"

/**
 * "Skip to content": the first focusable element on every page, visible only
 * while focused.
 *
 * The layouts do not share one target. Pages built on `SiteLayout` mark their
 * `<main id="main-content">`; a docs page passes the id to `DocsPage`, which
 * puts it on the `<article>` inside Fumadocs' own `<main>`; the auth demos
 * have no `<main>` and are found by their
 * `AuthLayout`. So the link resolves its target when activated, then moves
 * focus there — following a bare fragment link scrolls but leaves focus behind
 * in some browsers. Without JavaScript, `#main-content` still works where it
 * exists.
 */
export function SkipLink() {
  return (
    <a
      href="#main-content"
      onClick={(event) => {
        const target =
          document.getElementById("main-content") ??
          document.querySelector<HTMLElement>("main") ??
          document.querySelector<HTMLElement>('[data-slot="auth-layout"]')
        if (!target) return
        event.preventDefault()
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1")
        target.focus({ preventScroll: true })
        target.scrollIntoView()
      }}
      className="bg-primary text-primary-foreground focus-visible:ring-ring sr-only z-100 rounded-md px-4 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      Skip to content
    </a>
  )
}
