import { cva } from "class-variance-authority"

/**
 * The classes of a `NavigationMenuTrigger`, the same as a `SiteNav` link. Put
 * them on a top-level `NavigationMenuLink` so a plain link lines up with the
 * triggers beside it:
 *
 * ```tsx
 * <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
 *   <Link href="/pricing">Pricing</Link>
 * </NavigationMenuLink>
 * ```
 *
 * It lives outside `navigation-menu.tsx` because that file is a client module,
 * and a Server Component cannot call a function exported from one.
 */
export const navigationMenuTriggerStyle = cva(
  "group inline-flex h-9 w-max items-center justify-center rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[active]:text-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground"
)
