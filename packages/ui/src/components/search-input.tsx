"use client"

import * as React from "react"
import { SearchIcon, XIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group"

export type SearchInputProps = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue"
> & {
  /** The search text. Pass it with `onValueChange` to control the input. */
  value?: string
  /** The starting text when `value` is not passed. */
  defaultValue?: string
  /** Called with the new text as the person types, and with `""` when they clear it. */
  onValueChange?: (value: string) => void
  /** Accessible name of the clear button. Default `"Clear search"`. */
  clearLabel?: string
  /** Classes for the `InputGroup` around the input, such as a width. */
  groupClassName?: string
}

/**
 * A search box: an `InputGroup` with a search icon at the start, an input of
 * `type="search"`, and a clear button at the end that shows while there is
 * text. The clear button empties the box and puts focus back in it.
 *
 * Leave out `value` and it keeps its own state; pass `value` and
 * `onValueChange` to control it. `onChange` still fires as the person types,
 * but not on clear, so read clears from `onValueChange`. Give it a name with
 * `aria-label`, or a `FieldLabel` around it in a `Field`.
 *
 * ```tsx
 * export function ProjectSearch() {
 *   const [query, setQuery] = React.useState("")
 *   return (
 *     <SearchInput
 *       aria-label="Search projects"
 *       placeholder="Search projects…"
 *       value={query}
 *       onValueChange={setQuery}
 *     />
 *   )
 * }
 * ```
 */
function SearchInput({
  value,
  defaultValue = "",
  onValueChange,
  onChange,
  clearLabel = "Clear search",
  className,
  groupClassName,
  disabled,
  readOnly,
  ref,
  ...props
}: SearchInputProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const current = value ?? internal
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )

  function update(next: string) {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  return (
    <InputGroup className={groupClassName}>
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        ref={setRefs}
        type="search"
        value={current}
        onChange={(event) => {
          update(event.target.value)
          onChange?.(event)
        }}
        disabled={disabled}
        readOnly={readOnly}
        // The browser's own cancel button would sit beside ours.
        className={cn("[&::-webkit-search-cancel-button]:appearance-none", className)}
        {...props}
      />
      {current && !disabled && !readOnly ? (
        <InputGroupAddon align="end">
          <InputGroupButton
            aria-label={clearLabel}
            onClick={() => {
              update("")
              inputRef.current?.focus()
            }}
          >
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  )
}

export { SearchInput }
