"use client"

import * as React from "react"
import { FileTextIcon, HashIcon, SearchIcon, TextIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../components/command"
import { Kbd } from "../components/kbd"
import { Spinner } from "../components/spinner"

export type SearchResult = {
  id: string
  url: string
  /** "page" for a document, "heading" for a section, "text" for a match in body copy. */
  type: "page" | "heading" | "text"
  content: string
  /** The page a heading or text match belongs to, for grouping. */
  pageTitle?: string
}

export type DocSearchProps = {
  /**
   * Runs the query. Return results, or an empty array.
   *
   * With Fumadocs this is one line:
   * `const { search, setSearch, query } = useDocsSearch(client)` — pass a
   * function that sets the term and resolves with `query.data`.
   */
  onSearch: (query: string) => Promise<SearchResult[]>
  /** Called when a result is chosen. Navigate here. */
  onSelect?: (result: SearchResult) => void
  /** Milliseconds to wait after typing stops. Default 200. */
  debounce?: number
  placeholder?: string
  /** What the trigger button says. */
  label?: string
  /** Render your own trigger instead of the default button. */
  trigger?: React.ReactNode
  className?: string
}

const ICONS = { page: FileTextIcon, heading: HashIcon, text: TextIcon }

/**
 * Command-palette search for a docs site, opened with ⌘K or /.
 *
 * It owns the dialog, debouncing, the loading state and keyboard handling;
 * you supply the search function, so it works with Fumadocs' static or
 * server search, Orama, Algolia, or anything else.
 *
 * ```tsx
 * <DocSearch
 *   onSearch={async (q) => (await fetch(`/api/search?query=${q}`)).json()}
 *   onSelect={(r) => router.push(r.url)}
 * />
 * ```
 */
function DocSearch({
  onSearch,
  onSelect,
  debounce = 200,
  placeholder = "Search the docs…",
  label = "Search",
  trigger,
  className,
}: DocSearchProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<SearchResult[]>([])
  const [pending, setPending] = React.useState(false)

  // ⌘K / Ctrl+K anywhere; "/" only when not already typing in a field.
  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable

      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  // Debounced search. `cancelled` stops a slow earlier request from overwriting
  // the results of a later one.
  React.useEffect(() => {
    if (!open) return
    if (!query.trim()) {
      setResults([])
      setPending(false)
      return
    }

    let cancelled = false
    setPending(true)
    const timer = setTimeout(async () => {
      try {
        const found = await onSearch(query)
        if (!cancelled) setResults(found)
      } catch {
        if (!cancelled) setResults([])
      } finally {
        if (!cancelled) setPending(false)
      }
    }, debounce)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, open, onSearch, debounce])

  // Group section matches under the page they belong to.
  const grouped = React.useMemo(() => {
    const groups = new Map<string, SearchResult[]>()
    for (const result of results) {
      const key = result.type === "page" ? "Pages" : (result.pageTitle ?? "Results")
      const bucket = groups.get(key) ?? []
      bucket.push(result)
      groups.set(key, bucket)
    }
    return [...groups.entries()]
  }, [results])

  return (
    <>
      {trigger ? (
        <span onClick={() => setOpen(true)}>{trigger}</span>
      ) : (
        <Button
          variant="outline"
          onClick={() => setOpen(true)}
          className={cn(
            "text-muted-foreground w-full justify-start gap-2 font-normal sm:w-64",
            className
          )}
        >
          <SearchIcon />
          <span className="flex-1 text-left">{label}</span>
          <span className="hidden gap-0.5 sm:flex">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </span>
        </Button>
      )}

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search"
        description="Search the documentation"
        // Results arrive ranked by the search index; cmdk's own fuzzy filter
        // would re-order them and hide good matches.
        commandProps={{ shouldFilter: false }}
      >
        <CommandInput value={query} onValueChange={setQuery} placeholder={placeholder} />
        <CommandList>
          {pending ? (
            <div className="flex items-center justify-center gap-2 py-8">
              <Spinner size="sm" />
              <span className="text-muted-foreground text-sm">Searching…</span>
            </div>
          ) : null}

          {!pending && query.trim() && results.length === 0 ? (
            <CommandEmpty>No results for “{query}”.</CommandEmpty>
          ) : null}

          {!pending && !query.trim() ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              Type to search the documentation.
            </p>
          ) : null}

          {!pending
            ? grouped.map(([group, items]) => (
                <CommandGroup key={group} heading={group}>
                  {items.map((result) => {
                    const Icon = ICONS[result.type]
                    return (
                      <CommandItem
                        key={result.id}
                        value={result.id}
                        onSelect={() => {
                          setOpen(false)
                          onSelect?.(result)
                        }}
                      >
                        <Icon className="text-muted-foreground size-4 shrink-0" />
                        <span className="truncate">{result.content}</span>
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              ))
            : null}
        </CommandList>
      </CommandDialog>
    </>
  )
}

export { DocSearch }
