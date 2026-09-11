import * as React from "react"

import { cn } from "../lib/utils"
import { INVERTED_PANEL } from "../marketing/section"
import { GlowBackdrop, GridBackdrop } from "../marketing/backdrop"

export type AuthLayoutProps = React.ComponentProps<"div"> & {
  /** Your wordmark, usually wrapped in a link to "/". */
  logo?: React.ReactNode
  /**
   * "centred" — a card on a plain ground. Works at any width. Default.
   * "split"   — form on one side, a dark brand panel on the other. The panel is
   *             hidden below `lg`, so the form is never squeezed on mobile.
   */
  variant?: "centred" | "split"
  /** Content of the brand panel in the split layout — a quote, logos, a list. */
  aside?: React.ReactNode
  /** Which side the brand panel sits on. Default "end" (right). */
  asidePosition?: "start" | "end"
  /** Small print under the card: terms, a support link, a locale switcher. */
  footer?: React.ReactNode
}

/**
 * The page shell every auth route shares. It owns the full-height ground, the
 * logo, the centring and the brand panel; the form components own everything
 * inside.
 *
 * ```tsx
 * // app/(auth)/sign-in/page.tsx
 * <AuthLayout logo={<Wordmark />} variant="split" aside={<AuthAside … />}>
 *   <SignInForm … />
 * </AuthLayout>
 * ```
 */
function AuthLayout({
  className,
  logo,
  variant = "centred",
  aside,
  asidePosition = "end",
  footer,
  children,
  ...props
}: AuthLayoutProps) {
  const panel = (
    <div
      className={cn(
        "relative isolate hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12",
        INVERTED_PANEL,
        // In dark mode both halves sit on the same near-black, so the seam needs
        // a hairline to read as two panels.
        "border-border",
        asidePosition === "start" ? "lg:order-first lg:border-r" : "lg:border-l",
      )}
    >
      <GridBackdrop />
      <GlowBackdrop position="bottom" intensity={18} />
      {aside}
    </div>
  )

  const form = (
    <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
        {logo ? <div className="flex justify-start">{logo}</div> : null}
        {children}
        {footer ? <div className="text-muted-foreground text-xs text-pretty">{footer}</div> : null}
      </div>
    </div>
  )

  if (variant === "split") {
    return (
      <div
        data-slot="auth-layout"
        className={cn("bg-background min-h-dvh lg:grid lg:grid-cols-2", className)}
        {...props}
      >
        {form}
        {aside ? panel : null}
      </div>
    )
  }

  return (
    <div
      data-slot="auth-layout"
      className={cn(
        "bg-background flex min-h-dvh flex-col items-center justify-center px-6 py-12",
        className
      )}
      {...props}
    >
      <div className="flex w-full max-w-sm flex-col gap-8">
        {logo ? <div className="flex justify-center">{logo}</div> : null}
        {children}
        {footer ? (
          <div className="text-muted-foreground text-center text-xs text-pretty">{footer}</div>
        ) : null}
      </div>
    </div>
  )
}

export type AuthAsideProps = React.ComponentProps<"div"> & {
  /** A short line of proof — a quote, a stat, a promise. */
  quote?: React.ReactNode
  author?: React.ReactNode
  role?: React.ReactNode
  /** Anything at the top of the panel — a mark, a product name. */
  header?: React.ReactNode
}

/**
 * The default contents of the split layout's brand panel. Pass your own node to
 * `AuthLayout`'s `aside` instead if you want something else entirely.
 */
function AuthAside({ className, quote, author, role, header, children, ...props }: AuthAsideProps) {
  return (
    <div data-slot="auth-aside" className={cn("flex h-full flex-col justify-between", className)} {...props}>
      <div>{header}</div>
      {children}
      {quote ? (
        <figure className="flex flex-col gap-4">
          <blockquote className="text-xl font-medium text-balance">{quote}</blockquote>
          {author ? (
            <figcaption className="text-muted-foreground text-sm">
              <span className="text-foreground font-medium">{author}</span>
              {role ? <>, {role}</> : null}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
    </div>
  )
}

export type AuthHeaderProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  align?: "start" | "center"
  /** The heading level. Auth pages are usually the only thing on screen, so h1. */
  as?: "h1" | "h2"
}

/** Title and subtitle above an auth form. */
function AuthHeader({
  className,
  title,
  description,
  align = "start",
  as: As = "h1",
  ...props
}: AuthHeaderProps) {
  return (
    <div
      data-slot="auth-header"
      className={cn("flex flex-col gap-2", align === "center" && "text-center", className)}
      {...props}
    >
      <As className="text-2xl font-semibold tracking-tight text-balance">{title}</As>
      {description ? (
        <p className="text-muted-foreground text-sm text-pretty">{description}</p>
      ) : null}
    </div>
  )
}

/**
 * The "Already have an account? Sign in" line under a form.
 * Renders a plain `<a>`; pass `asChild`-style children if you need `next/link`.
 */
function AuthFooterLink({
  className,
  href,
  prompt,
  children,
  ...props
}: React.ComponentProps<"p"> & { href?: string; prompt?: React.ReactNode }) {
  return (
    <p
      data-slot="auth-footer-link"
      className={cn("text-muted-foreground text-center text-sm", className)}
      {...props}
    >
      {prompt}{" "}
      {href ? (
        <a
          href={href}
          className="text-brand focus-visible:ring-ring rounded-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
        >
          {children}
        </a>
      ) : (
        children
      )}
    </p>
  )
}

export { AuthAside, AuthFooterLink, AuthHeader, AuthLayout }
