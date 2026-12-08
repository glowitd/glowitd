"use client"

import * as React from "react"

import { cn } from "../lib/utils"
import {
  TAG_INPUT_LABELS,
  addTags,
  fillTagLabel,
  pasteSeparators,
  splitTags,
  type TagInputLabels,
  type TagInputLabelsInput,
  type TagRefusal,
} from "../lib/tag-input-model"
import { Chip } from "./chip"
import { ComboboxList, type ComboboxOption } from "./combobox-list"
import { Popover, PopoverAnchor, PopoverContent } from "./popover"

export type TagInputProps = {
  /** The tags, controlled. */
  value?: string[]
  /** The tags to start with, uncontrolled. */
  defaultValue?: string[]
  /** Called with the whole new list whenever a tag is added or removed. */
  onValueChange?: (value: string[]) => void
  /**
   * What turns the typed text into a tag: key names such as `"Enter"` or
   * `"Tab"`, and single characters such as `","` or `" "`. Default
   * `[",", "Enter"]`. Pasted text also splits on commas, semicolons and new
   * lines, whatever this is.
   */
  delimiters?: string[]
  /** Normalises typed text before anything else checks it, such as `(text) => text.toLowerCase()`. */
  transform?: (text: string) => string
  /**
   * Checks a tag after `transform`: return why it is refused, such as
   * `"not an email address"`, or `null` to accept it. A refused tag stays in
   * the input, and its reason shows under the field.
   */
  validate?: (tag: string) => string | null | undefined
  /** Accepts a tag already in the list. Duplicates are refused by default. */
  allowDuplicates?: boolean
  /** Refuses tags past this many, and says so. */
  maxTags?: number
  /**
   * Shows a list under the input as the person types, with the options that
   * match. Free text is still accepted. A tag equal to an option's `value`,
   * or to its `label` in any case, is stored as the `value` and shown with
   * the `label`.
   */
  suggestions?: ComboboxOption[]
  /**
   * Called with the typed text as it changes. Setting it turns off the
   * built-in filtering of `suggestions`, so filter them yourself, on the
   * server or in the client.
   */
  onSearchChange?: (query: string) => void
  /** Shows a spinner in the suggestions list, for while `onSearchChange` results load. */
  loading?: boolean
  /** Replaces any of `TAG_INPUT_LABELS`. */
  labels?: TagInputLabelsInput
  /**
   * Renders one hidden input with this name per tag, so a native form
   * submission or a Server Action receives them: `formData.getAll(name)`.
   */
  name?: string
  /** Shown in the input while it is empty. */
  placeholder?: string
  disabled?: boolean
  /** Matches `Input`: `"default"` is at least 36 px tall, `"sm"` at least 32 px. */
  size?: "sm" | "default"
  /** Classes for the field around the chips and the input. */
  className?: string
  /** Goes on the text input, so a `<Label htmlFor>` or `FormControl` names it. */
  id?: string
  ref?: React.Ref<HTMLInputElement>
  /** Called when focus leaves the whole field, after any typed text is added. */
  onBlur?: React.FocusEventHandler<HTMLInputElement>
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

/** Controlled when `value` is defined, otherwise keeps its own state. */
function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [own, setOwn] = React.useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : own
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setOwn(next)
      onChange?.(next)
    },
    [controlled, onChange]
  )
  return [current, set] as const
}

function matches(option: ComboboxOption, query: string) {
  const q = query.toLocaleLowerCase()
  return [option.label, option.value, option.description ?? ""].some((text) =>
    text.toLocaleLowerCase().includes(q)
  )
}

const DEFAULT_DELIMITERS = [",", "Enter"]

/**
 * A text field that turns what you type into a list of tags, shown as chips
 * that wrap onto more lines. Use it for free text that is a list: email
 * addresses to invite, labels, keywords, allowed domains. To pick only from a
 * known list, use `Combobox` with `multiple` instead.
 *
 * The value is a `string[]`. Enter, a comma, or leaving the field adds the
 * typed text as a tag. Pasted text splits on commas, semicolons and new
 * lines, so a pasted list of addresses adds one tag each. `transform` runs
 * first, then duplicates, `maxTags` and `validate` are checked; a refused tag
 * stays in the input with its reason under the field.
 *
 * An invite field that accepts only email addresses, posted to a Server
 * Action as one `invite` entry per address:
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Invite people</FieldLabel>
 *   <FieldControl>
 *     <TagInput
 *       name="invite"
 *       placeholder="name@company.com"
 *       transform={(text) => text.toLowerCase()}
 *       validate={(tag) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) ? null : "not an email address")}
 *       maxTags={20}
 *     />
 *   </FieldControl>
 *   <FieldDescription>Paste a list, or press Enter after each address.</FieldDescription>
 * </Field>
 * ```
 *
 * A labels field with suggestions. Typing shows the labels that match; any
 * other text is still added as a new label.
 *
 * ```tsx
 * const [labels, setLabels] = React.useState<string[]>(["bug"])
 *
 * <TagInput
 *   aria-label="Labels"
 *   value={labels}
 *   onValueChange={setLabels}
 *   suggestions={[
 *     { value: "bug", label: "Bug" },
 *     { value: "docs", label: "Documentation" },
 *     { value: "perf", label: "Performance" },
 *   ]}
 *   placeholder="Add a label"
 * />
 * ```
 *
 * From the keyboard: in an empty input, Backspace moves to the last chip and a
 * second Backspace removes it. ← at the start of the input moves onto the
 * chips; ← and → move between them, Delete or Backspace removes one, and →
 * past the last returns to the input. Additions, removals and refusals are
 * announced to screen readers.
 *
 * Inside `FormControl`, pass `field.value`, `field.onChange`, `field.onBlur`
 * and `field.ref`; the control's `id`, `aria-invalid` and `aria-describedby`
 * land on the text input.
 */
function TagInput({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  delimiters = DEFAULT_DELIMITERS,
  transform,
  validate,
  allowDuplicates = false,
  maxTags,
  suggestions,
  onSearchChange,
  loading = false,
  labels: labelsProp,
  name,
  placeholder,
  disabled = false,
  size = "default",
  className,
  id,
  ref,
  onBlur,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: TagInputProps) {
  const labels = React.useMemo<TagInputLabels>(() => ({ ...TAG_INPUT_LABELS, ...labelsProp }), [labelsProp])
  const [tags, setTags] = useControllable(valueProp, defaultValue, onValueChange)
  const [text, setText] = React.useState("")
  const [refusals, setRefusals] = React.useState<TagRefusal[]>([])
  const [focused, setFocused] = React.useState(false)
  const [dismissed, setDismissed] = React.useState(false)
  const [browsing, setBrowsing] = React.useState(false)
  const [highlighted, setHighlighted] = React.useState("")
  const [listId, setListId] = React.useState<string>()
  const [activeId, setActiveId] = React.useState<string>()

  const baseId = React.useId()
  const errorId = `${baseId}-error`
  const fieldRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const chipButtons = React.useRef<(HTMLButtonElement | null)[]>([])
  // Only the pointer and the arrow keys move the highlight: the list's own
  // habit of highlighting its first option would make Enter pick a
  // suggestion when the person meant the text they typed.
  const pointerMoving = React.useRef(false)

  const setInputRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLInputElement | null>).current = node
    },
    [ref]
  )

  // Announcements from one tick, such as a pasted list, are read together.
  const [announcement, setAnnouncement] = React.useState("")
  const said = React.useRef<string[]>([])
  const say = React.useCallback((messages: string[]) => {
    if (messages.length === 0) return
    said.current.push(...messages)
    if (said.current.length > messages.length) return
    queueMicrotask(() => {
      setAnnouncement(said.current.join(". "))
      said.current = []
    })
  }, [])

  // Remember every suggestion seen, so a tag keeps its label after a server
  // search returns results that leave it out.
  const seen = React.useRef(new Map<string, ComboboxOption>())
  for (const option of suggestions ?? []) seen.current.set(option.value, option)
  const labelOf = (tag: string) => seen.current.get(tag)?.label ?? tag

  const resolve = React.useCallback((tag: string) => {
    if (seen.current.has(tag)) return tag
    const lower = tag.toLocaleLowerCase()
    for (const option of seen.current.values()) {
      if (option.label.toLocaleLowerCase() === lower || option.value.toLocaleLowerCase() === lower) {
        return option.value
      }
    }
    return tag
  }, [])

  const query = text.trim()
  const shown = React.useMemo(() => {
    if (!suggestions) return []
    const fresh = allowDuplicates ? suggestions : suggestions.filter((o) => !tags.includes(o.value))
    return onSearchChange || !query ? fresh : fresh.filter((o) => matches(o, query))
  }, [suggestions, tags, allowDuplicates, onSearchChange, query])
  const pickable = shown.filter((o) => !o.disabled)

  const open =
    Boolean(suggestions) &&
    focused &&
    !disabled &&
    !dismissed &&
    (query !== "" || browsing) &&
    (shown.length > 0 || loading)

  /** Adds candidates, keeps the refused ones in the input, and says what happened. */
  const commit = (candidates: string[], options: { raw?: boolean; rest?: string } = {}) => {
    const { next, added, refused } = addTags(tags, candidates, {
      transform,
      validate,
      allowDuplicates,
      maxTags,
      resolve,
      raw: options.raw,
      labels,
    })
    if (added.length) setTags(next)
    setRefusals(refused)
    const kept = refused.map((r) => r.tag)
    if (options.rest) kept.push(options.rest)
    if (!options.raw) setText(kept.join(", "))
    setHighlighted("")
    setBrowsing(false)
    say([
      ...added.map((tag) => fillTagLabel(labels.added, { tag: labelOf(tag) })),
      ...refused.map((r) => fillTagLabel(labels.refused, { tag: labelOf(r.tag), reason: r.reason })),
    ])
    return refused.length === 0
  }

  const updateText = (next: string) => {
    pointerMoving.current = false
    setText(next)
    setRefusals([])
    setDismissed(false)
    setHighlighted("")
    onSearchChange?.(next.trim())
  }

  const remove = (index: number, focusAfter: "input" | "same") => {
    const tag = tags[index]
    if (tag === undefined || disabled) return
    const next = tags.filter((_, i) => i !== index)
    setTags(next)
    say([fillTagLabel(labels.removed, { tag: labelOf(tag) })])
    if (focusAfter === "input" || index >= next.length) {
      focusInput()
    } else {
      // The chip after the removed one takes its place, once it has rendered.
      focusAfterRemove.current = index
    }
  }

  const focusAfterRemove = React.useRef<number | null>(null)
  React.useLayoutEffect(() => {
    const index = focusAfterRemove.current
    if (index === null) return
    focusAfterRemove.current = null
    chipButtons.current[index]?.focus()
  }, [tags])

  const focusInput = (caret?: number) => {
    const input = inputRef.current
    if (!input) return
    input.focus()
    if (caret !== undefined) input.setSelectionRange(caret, caret)
  }

  const focusChip = (index: number) => chipButtons.current[index]?.focus()

  const pick = (value: string) => {
    if (commit([value], { raw: true })) {
      setText("")
      onSearchChange?.("")
    }
    focusInput()
  }

  const moveHighlight = (step: 1 | -1 | "first" | "last") => {
    if (pickable.length === 0) return
    const index = pickable.findIndex((o) => o.value === highlighted)
    let next: number
    if (step === "first") next = 0
    else if (step === "last") next = pickable.length - 1
    else if (index === -1) next = step === 1 ? 0 : pickable.length - 1
    else next = (index + step + pickable.length) % pickable.length
    setHighlighted(pickable[next]!.value)
  }

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    const input = event.currentTarget
    const atStart = input.selectionStart === 0 && input.selectionEnd === 0

    if (suggestions && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault()
      setDismissed(false)
      if (!open) {
        setBrowsing(true)
        setHighlighted(pickable[event.key === "ArrowDown" ? 0 : pickable.length - 1]?.value ?? "")
      } else {
        moveHighlight(event.key === "ArrowDown" ? 1 : -1)
      }
      return
    }

    if (event.key === "Enter" && open && highlighted) {
      event.preventDefault()
      pick(highlighted)
      return
    }

    if (event.key.length > 1 && delimiters.includes(event.key)) {
      // An empty input lets Enter submit the form, and Tab move on.
      if (!text.trim()) return
      event.preventDefault()
      commit([text])
      return
    }

    if (event.key === "Backspace" && text === "" && tags.length > 0) {
      event.preventDefault()
      focusChip(tags.length - 1)
      return
    }

    if (event.key === "ArrowLeft" && atStart && tags.length > 0) {
      event.preventDefault()
      focusChip(tags.length - 1)
    }
  }

  const onChipKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault()
        focusChip(Math.max(0, index - 1))
        break
      case "ArrowRight":
        event.preventDefault()
        if (index >= tags.length - 1) focusInput(0)
        else focusChip(index + 1)
        break
      case "Backspace":
      case "Delete":
        event.preventDefault()
        remove(index, "same")
        break
    }
  }

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.currentTarget.value
    const chars = delimiters.filter((d) => d.length === 1)
    const last = Math.max(...chars.map((c) => next.lastIndexOf(c)), -1)
    if (last === -1) {
      updateText(next)
      return
    }
    // Typed (or dropped) text holding a delimiter: add what comes before the
    // last one, and keep typing what comes after it.
    const rest = next.slice(last + 1)
    const parts = splitTags(next.slice(0, last), chars)
    setDismissed(false)
    if (parts.length === 0) {
      updateText(rest)
      return
    }
    commit(parts, { rest: rest.trimStart() || undefined })
    onSearchChange?.(rest.trim())
  }

  const onPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text")
    const separators = pasteSeparators(delimiters)
    if (!separators.some((s) => pasted.includes(s))) return
    event.preventDefault()
    const input = event.currentTarget
    const before = input.value.slice(0, input.selectionStart ?? input.value.length)
    const after = input.value.slice(input.selectionEnd ?? input.value.length)
    commit(splitTags(before + pasted + after, separators))
    onSearchChange?.("")
  }

  const inside = (node: EventTarget | null) =>
    node instanceof Node &&
    (fieldRef.current?.contains(node) === true || contentRef.current?.contains(node) === true)

  const onFieldFocus = () => setFocused(true)

  const onFieldBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (inside(event.relatedTarget)) return
    setFocused(false)
    setBrowsing(false)
    setHighlighted("")
    if (text.trim() && !disabled) commit([text])
    if (event.target === inputRef.current) onBlur?.(event as React.FocusEvent<HTMLInputElement>)
  }

  // The input's `aria-controls` and `aria-activedescendant` point into the
  // list, whose ids the list makes up itself.
  React.useEffect(() => {
    if (!open) {
      setListId(undefined)
      setActiveId(undefined)
      return
    }
    const list = contentRef.current?.querySelector<HTMLElement>("[cmdk-list]")
    setListId(list?.id || undefined)
    const active = highlighted
      ? Array.from(contentRef.current?.querySelectorAll<HTMLElement>("[cmdk-item]") ?? []).find(
          (item) => item.getAttribute("data-value") === highlighted
        )
      : undefined
    setActiveId(active?.id || undefined)
    active?.scrollIntoView({ block: "nearest" })
  }, [open, highlighted, shown])

  chipButtons.current.length = tags.length
  // Stable keys, so removing a chip does not remount the ones after it. A tag
  // can repeat with `allowDuplicates`, so count its occurrences.
  const keys = React.useMemo(() => {
    const count = new Map<string, number>()
    return tags.map((tag) => {
      const n = (count.get(tag) ?? 0) + 1
      count.set(tag, n)
      return `${n}:${tag}`
    })
  }, [tags])

  const describedBy =
    [ariaDescribedBy, refusals.length > 0 && errorId].filter(Boolean).join(" ") || undefined
  const invalid = refusals.length > 0 ? true : ariaInvalid

  return (
    <div data-slot="tag-input-root" className="grid gap-2">
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (!next) setDismissed(true)
        }}
      >
        <PopoverAnchor asChild>
          <div
            ref={fieldRef}
            data-slot="tag-input"
            data-size={size}
            data-disabled={disabled ? "" : undefined}
            // Marks the chips' text as part of a disabled control, which the
            // input's own `disabled` cannot: contrast rules do not apply to it.
            aria-disabled={disabled || undefined}
            onFocus={onFieldFocus}
            onBlur={onFieldBlur}
            onMouseDown={(event) => {
              // A click on the field's empty space types into the input.
              if (event.target === event.currentTarget && !disabled) {
                event.preventDefault()
                focusInput()
              }
            }}
            className={cn(
              "flex w-full min-w-0 cursor-text flex-wrap items-center gap-1 rounded-md border border-input bg-field px-1 text-base shadow-xs transition-[color,box-shadow] outline-none hover:bg-field-hover md:text-sm",
              "data-[size=default]:min-h-9 data-[size=default]:py-[3px] data-[size=sm]:min-h-8 data-[size=sm]:py-px",
              "has-[[data-slot=tag-input-control]:focus-visible]:border-ring has-[[data-slot=tag-input-control]:focus-visible]:ring-[3px] has-[[data-slot=tag-input-control]:focus-visible]:ring-ring/50",
              "has-[[data-slot=tag-input-control][aria-invalid=true]]:border-destructive has-[[data-slot=tag-input-control][aria-invalid=true]]:ring-field-invalid",
              "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
              className
            )}
          >
            {tags.map((tag, index) => {
              const label = labelOf(tag)
              return (
                <Chip
                  key={keys[index]}
                  data-slot="tag-input-chip"
                  title={label}
                  className="max-w-full has-[:focus-visible]:border-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50"
                  disabled={disabled}
                  onRemove={() => remove(index, "input")}
                  removeLabel={fillTagLabel(labels.remove, { tag: label })}
                  removeButtonProps={{
                    tabIndex: -1,
                    ref: (node: HTMLButtonElement | null) => {
                      chipButtons.current[index] = node
                    },
                    onKeyDown: (event) => onChipKeyDown(event, index),
                  }}
                >
                  {label}
                </Chip>
              )
            })}
            <input
              ref={setInputRef}
              id={id}
              type="text"
              data-slot="tag-input-control"
              value={text}
              placeholder={placeholder}
              disabled={disabled}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="enter"
              role={suggestions ? "combobox" : undefined}
              aria-autocomplete={suggestions ? "list" : undefined}
              aria-expanded={suggestions ? open : undefined}
              aria-controls={open ? listId : undefined}
              aria-activedescendant={open ? activeId : undefined}
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              onChange={onChange}
              onKeyDown={onInputKeyDown}
              onPaste={onPaste}
              className="h-7 min-w-[8ch] flex-1 bg-transparent px-2 outline-none placeholder:text-muted-foreground disabled:pointer-events-none in-data-[size=sm]:h-6"
            />
          </div>
        </PopoverAnchor>

        {suggestions ? (
          <PopoverContent
            ref={contentRef}
            align="start"
            aria-label={labels.suggestions}
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            onInteractOutside={(event) => {
              if (inside(event.target)) event.preventDefault()
            }}
            // Keep focus in the input while the pointer picks an option.
            onMouseDown={(event) => event.preventDefault()}
            onPointerMoveCapture={() => {
              pointerMoving.current = true
            }}
            onPointerMove={() => {
              pointerMoving.current = false
            }}
            className="w-(--radix-popover-trigger-width) min-w-56 p-0"
          >
            <ComboboxList
              search={false}
              options={shown}
              values={[]}
              onSelect={pick}
              query={query}
              onQueryChange={() => {}}
              manualFilter
              loading={loading}
              loadingText={labels.loading}
              searchPlaceholder={labels.suggestions}
              listLabel={labels.suggestions}
              emptyText={null}
              highlighted={highlighted}
              onHighlightedChange={(next) => {
                if (pointerMoving.current) setHighlighted(next)
              }}
            />
          </PopoverContent>
        ) : null}
      </Popover>

      {refusals.length > 0 ? (
        <ul id={errorId} data-slot="tag-input-error" className="grid gap-1 text-sm text-destructive">
          {refusals.map((r, i) => (
            <li key={i}>{fillTagLabel(labels.refused, { tag: labelOf(r.tag), reason: r.reason })}</li>
          ))}
        </ul>
      ) : null}

      {name ? tags.map((tag, i) => <input key={keys[i]} type="hidden" name={name} value={tag} />) : null}

      <div role="status" className="sr-only">
        {announcement}
      </div>
    </div>
  )
}

export { TagInput }
