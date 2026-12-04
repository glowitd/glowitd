"use client"

import { SearchIcon } from "lucide-react"
import { useSearchContext } from "fumadocs-ui/contexts/search"
import { Button } from "@glowitd/ui"

/** Opens Fumadocs' search dialog — the same one as the header's ⌘K. */
export function SearchButton({
  children = "Search the docs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick">) {
  const { enabled, setOpenSearch } = useSearchContext()
  if (!enabled) return null

  return (
    <Button type="button" onClick={() => setOpenSearch(true)} {...props}>
      <SearchIcon />
      {children}
    </Button>
  )
}
