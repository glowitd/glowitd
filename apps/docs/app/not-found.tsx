import type { Metadata } from "next"
import Link from "next/link"
import { BookIcon, HomeIcon, MapPinOffIcon } from "lucide-react"
import { HomeLayout } from "fumadocs-ui/layouts/home"
import { AuthNotice, Button } from "@glowitd/ui"

import { baseOptions } from "@/app/layout.config"
import { SearchButton } from "@/components/search-button"

export const metadata: Metadata = {
  title: "Page not found",
}

/**
 * Every unmatched URL, and every `notFound()` — including a missing docs slug,
 * since `app/docs` has no not-found of its own — lands here, inside the shared
 * header so search and navigation still work.
 */
export default function NotFound() {
  return (
    <HomeLayout {...baseOptions}>
      {/* HomeLayout already renders the <main> landmark. */}
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-24">
        <AuthNotice
          icon={<MapPinOffIcon />}
          title="Page not found"
          description="This page doesn't exist, or it has moved. Search the docs, or start again from one of these."
          actions={
            <>
              <SearchButton />
              <Button asChild variant="outline">
                <Link href="/docs">
                  <BookIcon />
                  Read the docs
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/">
                  <HomeIcon />
                  Go to the home page
                </Link>
              </Button>
            </>
          }
        />
      </div>
    </HomeLayout>
  )
}
