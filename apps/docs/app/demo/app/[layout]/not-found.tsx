"use client"

import { Button, StatusScreen } from "@glowitd/ui"
import { RocketIcon } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"

import { href, isLayout } from "../fixtures"

/**
 * An unknown page in the demo app, such as /demo/app/sidebar/nope. It renders
 * inside the `AppShell` of `layout.tsx`, as an app's own 404 would. A client
 * component only because `not-found.tsx` gets no params, so it reads the
 * layout from the URL to link back into the same one.
 */
export default function AppDemoNotFound() {
  const { layout } = useParams<{ layout: string }>()
  const current = isLayout(layout) ? layout : "sidebar"

  return (
    <StatusScreen
      variant="not-found"
      actions={
        <>
          <Button asChild>
            <Link href={href(current, "deployments")}>
              <RocketIcon /> Open Deployments
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={href(current, "")}>Go to the overview</Link>
          </Button>
        </>
      }
    />
  )
}
