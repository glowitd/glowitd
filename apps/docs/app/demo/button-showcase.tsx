"use client"

import Link from "next/link"
import { Button, Spinner, toast } from "@glowitd/ui"

/**
 * Every button variant, each doing something small so none of them is inert.
 * A client component only because the buttons have click handlers.
 */
export function ButtonShowcase() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onClick={() => toast.success("checkout-service deployed to production")}>
        Default
      </Button>
      <Button variant="secondary" onClick={() => toast("Preview URL copied")}>
        Secondary
      </Button>
      <Button variant="outline" onClick={() => toast.info("Build logs are retained for 30 days")}>
        Outline
      </Button>
      <Button variant="ghost" onClick={() => toast("Notification dismissed")}>
        Ghost
      </Button>
      <Button variant="link" asChild>
        <Link href="/docs/components#compose-do-not-fork">Link</Link>
      </Button>
      <Button variant="destructive" onClick={() => toast.error("search-worker deployment cancelled")}>
        Destructive
      </Button>
      <Button disabled>
        <Spinner className="text-current" /> Saving
      </Button>
    </div>
  )
}
