import * as React from "react"

/**
 * Social identity providers, their labels and their brand marks.
 *
 * ---------------------------------------------------------------------------
 * THE ONE PLACE RAW COLOURS ARE ALLOWED
 * ---------------------------------------------------------------------------
 * Every other file in Glow uses semantic tokens only. Provider logos are the
 * exception: a Google "G" recoloured to the brand lime is both unrecognisable
 * and against Google's brand terms. These marks therefore carry their own hex
 * values and must not be themed. GitHub is intentionally `currentColor` — its
 * mark is monochrome by design and is meant to take the surrounding text
 * colour, which is what makes it work in both light and dark.
 *
 * The paths are simplified versions of each provider's mark. Before shipping a
 * public product, check the provider's current brand guidelines — most require
 * a minimum size and clear space, and some restrict the wording of the button.
 */

export type SocialProviderId = "google" | "microsoft" | "github" | "facebook" | "bitbucket"

function GoogleMark(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" {...props}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07L5.84 9.9C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  )
}

function MicrosoftMark(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 23 23" aria-hidden focusable="false" {...props}>
      <path fill="#F25022" d="M1 1h10v10H1z" />
      <path fill="#7FBA00" d="M12 1h10v10H12z" />
      <path fill="#00A4EF" d="M1 12h10v10H1z" />
      <path fill="#FFB900" d="M12 12h10v10H12z" />
    </svg>
  )
}

function GitHubMark(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" {...props}>
      {/* Monochrome by design — takes the button's text colour. */}
      <path
        fill="currentColor"
        d="M12 .3a12 12 0 0 0-3.79 23.4c.6.1.82-.26.82-.58v-2.23c-3.34.72-4.04-1.4-4.04-1.4-.55-1.4-1.34-1.77-1.34-1.77-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.96 0-1.32.47-2.39 1.24-3.23-.13-.3-.54-1.53.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.65.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.23 0 4.63-2.8 5.65-5.48 5.95.43.37.82 1.1.82 2.22v3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3z"
      />
    </svg>
  )
}

function FacebookMark(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" {...props}>
      <path
        fill="#1877F2"
        d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69.63 0 1.55.06 2.2.14v2.9h-1.03c-1.49 0-1.96.93-1.96 1.89v2.42h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"
      />
    </svg>
  )
}

function BitbucketMark(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" {...props}>
      <path
        fill="#2684FF"
        d="M.78 1.13a.78.78 0 0 0-.77.9l3.26 19.8c.09.5.52.87 1.03.88h15.62c.38 0 .71-.27.77-.65l3.26-20.03a.78.78 0 0 0-.77-.9zm13.72 13.97h-4.96L8.2 8.1h7.6z"
      />
    </svg>
  )
}

export type SocialProvider = {
  id: SocialProviderId
  /** Shown as "Continue with {label}". */
  label: string
  icon: React.ComponentType<React.ComponentProps<"svg">>
  /**
   * True when Better Auth has no first-class provider for this and the app must
   * use the `genericOAuth` plugin. `createBetterAuthHandlers` routes these to
   * `signIn.oauth2({ providerId })` instead of `signIn.social({ provider })`.
   */
  generic?: boolean
}

/** Every provider Glow knows how to render, keyed by Better Auth's provider id. */
export const SOCIAL_PROVIDERS: Record<SocialProviderId, SocialProvider> = {
  google: { id: "google", label: "Google", icon: GoogleMark },
  microsoft: { id: "microsoft", label: "Microsoft", icon: MicrosoftMark },
  github: { id: "github", label: "GitHub", icon: GitHubMark },
  facebook: { id: "facebook", label: "Facebook", icon: FacebookMark },
  bitbucket: { id: "bitbucket", label: "Bitbucket", icon: BitbucketMark, generic: true },
}

/** The provider ids Better Auth supports natively, in a sensible display order. */
export const NATIVE_PROVIDERS: SocialProviderId[] = [
  "google",
  "microsoft",
  "github",
  "facebook",
]

export { BitbucketMark, FacebookMark, GitHubMark, GoogleMark, MicrosoftMark }
