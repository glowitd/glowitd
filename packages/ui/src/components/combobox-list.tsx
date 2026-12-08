"use client"

// The searchable list inside `Combobox`'s popover, shared with `FilterBar`'s
// `enum` filter, which shows it inline rather than in a second popover, and
// with `TagInput`'s suggestions, which have no search box of their own.
// Internal: not exported from the package.

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./command"
import { Spinner } from "./spinner"

export type ComboboxOption = {
  /** What `onValueChange` reports and the hidden input submits. Unique in the list. */
  value: string
  /** What the person reads, searches and sees on the trigger or chip. */
  label: string
  /** An icon element, such as `<GlobeIcon />`, shown before the label. */
  icon?: React.ReactNode
  /** A second line in the list, also matched by the search. */
  description?: string
  disabled?: boolean
}

export type ComboboxListProps = {
  options: ComboboxOption[]
  /** The chosen values: each shows a check mark and `aria-checked`. */
  values: string[]
  /** Called with an option's value when it is picked. Picking a chosen option again is for the caller to read as "remove". */
  onSelect: (value: string) => void
  /** The search text, controlled. */
  query: string
  onQueryChange: (query: string) => void
  /** Turns off the built-in filtering, for options the caller searches for itself. */
  manualFilter?: boolean
  /** Shows a spinner in place of the options, which are stale while new ones load. */
  loading?: boolean
  loadingText: string
  searchPlaceholder: string
  emptyText: React.ReactNode
  /** The option highlighted first. */
  defaultValue?: string
  className?: string
  /** Classes for the scrolling list, such as a `max-h-*`. */
  listClassName?: string
  /** Names the list; default `searchPlaceholder`. */
  label?: string
  /** Focus the search box when the list mounts. */
  autoFocus?: boolean
  /**
   * Leaves out the search box, for a caller whose own text field drives the
   * list, as `TagInput`'s does. That caller filters `options` itself (set
   * `manualFilter`), and moves the highlight with `highlighted`.
   */
  search?: boolean
  /** The highlighted option's value, controlled; `""` for none. */
  highlighted?: string
  /** Called when the list moves the highlight, such as when the pointer moves over an option. */
  onHighlightedChange?: (value: string) => void
  /** Names the list of options itself; default `"Suggestions"`. */
  listLabel?: string
}

export function ComboboxList({
  options,
  values,
  onSelect,
  query,
  onQueryChange,
  manualFilter = false,
  loading = false,
  loadingText,
  searchPlaceholder,
  emptyText,
  defaultValue,
  className,
  listClassName,
  label,
  autoFocus,
  search = true,
  highlighted,
  onHighlightedChange,
  listLabel,
}: ComboboxListProps) {
  return (
    <Command
      shouldFilter={manualFilter ? false : undefined}
      defaultValue={defaultValue}
      value={highlighted}
      onValueChange={onHighlightedChange}
      label={label ?? searchPlaceholder}
      className={className}
    >
      {search ? (
        <CommandInput
          autoFocus={autoFocus}
          placeholder={searchPlaceholder}
          value={query}
          onValueChange={onQueryChange}
        />
      ) : null}
      <CommandList className={listClassName} label={listLabel}>
        {loading ? (
          <div
            data-slot="combobox-loading"
            className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground"
          >
            <Spinner label={loadingText} />
            <span aria-hidden>{loadingText}</span>
          </div>
        ) : (
          <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">{emptyText}</CommandEmpty>
        )}
        {!loading && options.length ? (
          <CommandGroup>
            {options.map((option) => {
              const selected = values.includes(option.value)
              return (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  keywords={option.description ? [option.label, option.description] : [option.label]}
                  disabled={option.disabled}
                  aria-checked={selected}
                  onSelect={() => onSelect(option.value)}
                >
                  {option.icon}
                  <span className="grid min-w-0 flex-1">
                    <span className="truncate">{option.label}</span>
                    {option.description ? (
                      <span className="truncate text-xs text-muted-foreground">{option.description}</span>
                    ) : null}
                  </span>
                  <CheckIcon className={cn("ml-auto size-4", selected ? "opacity-100" : "opacity-0")} />
                </CommandItem>
              )
            })}
          </CommandGroup>
        ) : null}
      </CommandList>
    </Command>
  )
}
