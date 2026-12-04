"use client"

import * as React from "react"
import { MenuIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../components/sheet"
import { Container } from "./section"

export type NavLink = {
  label: React.ReactNode
  href: string
  /** Mark the current page. */
  active?: boolean
  external?: boolean
}

export type SiteNavProps = React.ComponentProps<"header"> & {
  /** Your wordmark or logo, usually wrapped in a link to "/". */
  logo: React.ReactNode
  links?: NavLink[]
  /** Buttons on the right — sign in, book a demo, the theme toggle. */
  actions?: React.ReactNode
  /** Stick to the top of the viewport with a blurred background. Default true. */
  sticky?: boolean
  /** Hairline along the bottom edge. Default true. */
  bordered?: boolean
  /** Accessible name for the mobile menu button. */
  menuLabel?: string
}

/**
 * The marketing site header, with a sheet-based mobile menu.
 *
 * ```tsx
 * <SiteNav
 *   logo={<Link href="/"><Wordmark /></Link>}
 *   links={[{ label: "Product", href: "/product" }, { label: "Pricing", href: "/pricing" }]}
 *   actions={<><ThemeToggle /><Button size="sm">Book a demo</Button></>}
 * />
 * ```
 *
 * Links render as plain `<a>`. In a Next app, pass `next/link` elements through
 * `links` is not possible — instead render your own trigger content via
 * `actions`, or accept the full page navigation, which is fine for a marketing
 * site with distinct routes.
 */
function SiteNav({
  className,
  logo,
  links = [],
  actions,
  sticky = true,
  bordered = true,
  menuLabel = "Open menu",
  ...props
}: SiteNavProps) {
  return (
    <header
      data-slot="site-nav"
      className={cn(
        "z-50 w-full",
        sticky && "bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 backdrop-blur",
        bordered && "border-border border-b",
        className
      )}
      {...props}
    >
      <Container width="wide">
        <nav className="flex h-16 items-center justify-between gap-6">
          <div className="flex shrink-0 items-center">{logo}</div>

          {links.length > 0 ? (
            <ul className="hidden items-center gap-1 md:flex">
              {links.map((link, i) => (
                <li key={`${i}:${link.href}`}>
                  <a
                    href={link.href}
                    aria-current={link.active ? "page" : undefined}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noreferrer noopener" : undefined}
                    className={cn(
                      "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                      link.active ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 md:flex">{actions}</div>

            {links.length > 0 || actions ? (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden" aria-label={menuLabel}>
                    <MenuIcon />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full max-w-sm">
                  <SheetHeader>
                    <SheetTitle>Menu</SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col gap-1 px-4">
                    {links.map((link, i) => (
                      <SheetClose asChild key={`${i}:${link.href}`}>
                        <a
                          href={link.href}
                          aria-current={link.active ? "page" : undefined}
                          className={cn(
                            "hover:bg-accent hover:text-accent-foreground rounded-md px-3 py-2.5 text-base font-medium transition-colors",
                            link.active ? "text-foreground" : "text-muted-foreground"
                          )}
                        >
                          {link.label}
                        </a>
                      </SheetClose>
                    ))}
                  </div>
                  {actions ? (
                    <div className="mt-auto flex flex-col gap-2 px-4 pb-6 [&>*]:w-full">
                      {actions}
                    </div>
                  ) : null}
                </SheetContent>
              </Sheet>
            ) : null}
          </div>
        </nav>
      </Container>
    </header>
  )
}

export { SiteNav }
