"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Badge } from "./badge"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./command"
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "./popover"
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

type ComboboxBaseProps = {
  options: ComboboxOption[]
  /** Shown on the trigger when nothing is chosen. Default `"Select…"`. */
  placeholder?: string
  /** Placeholder of the search box in the list. Default `"Search…"`. */
  searchPlaceholder?: string
  /** Shown in the list when no option matches. Default `"No results."`. */
  emptyText?: React.ReactNode
  /**
   * Called with the search text as the person types. Setting it turns off the
   * built-in filtering, so filter `options` yourself, on the server or in the
   * client.
   */
  onSearchChange?: (query: string) => void
  /** Shows a spinner row in the list, for while `onSearchChange` results load. */
  loading?: boolean
  /** Text beside the spinner. Default `"Loading…"`. */
  loadingText?: string
  /**
   * Renders hidden inputs with this name, so a native form submission or a
   * Server Action receives the value: one input, or one per chosen value with
   * `multiple`.
   */
  name?: string
  disabled?: boolean
  /** Matches `SelectTrigger`: `"default"` is 36 px tall, `"sm"` is 32 px. */
  size?: "sm" | "default"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Classes for the trigger. It is `w-full` by default. */
  className?: string
  /** Goes on the trigger button, so a `<Label htmlFor>` or `FormControl` names it. */
  id?: string
  ref?: React.Ref<HTMLButtonElement>
  onBlur?: React.FocusEventHandler<HTMLButtonElement>
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

export type ComboboxSingleProps = ComboboxBaseProps & {
  multiple?: false
  /** The chosen option's `value`, or `""` for none. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export type ComboboxMultipleProps = ComboboxBaseProps & {
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps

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

/**
 * How many chips fit in `area` beside a "+N" chip. Measures an invisible row
 * holding every chip, so the answer does not depend on what is shown now.
 */
function useFittingChips(count: number, key: string) {
  const areaRef = React.useRef<HTMLDivElement>(null)
  const measureRef = React.useRef<HTMLDivElement>(null)
  const [fit, setFit] = React.useState(count)

  React.useLayoutEffect(() => {
    const area = areaRef.current
    const measure = measureRef.current
    if (!area || !measure) return

    const compute = () => {
      const items = Array.from(measure.children) as HTMLElement[]
      const more = items.pop()
      const available = area.getBoundingClientRect().width
      const gap = parseFloat(getComputedStyle(measure).columnGap) || 0
      const moreWidth = more?.getBoundingClientRect().width ?? 0
      let used = 0
      let fitting = 0
      for (let i = 0; i < items.length; i++) {
        const next = used + (i > 0 ? gap : 0) + items[i]!.getBoundingClientRect().width
        const reserve = i < items.length - 1 ? gap + moreWidth : 0
        if (next + reserve > available) break
        used = next
        fitting = i + 1
      }
      setFit(fitting)
    }

    compute()
    const observer = new ResizeObserver(compute)
    observer.observe(area)
    return () => observer.disconnect()
  }, [key])

  return { areaRef, measureRef, fit: Math.min(fit, count) }
}

function Chip({
  option,
  onRemove,
  disabled,
}: {
  option: ComboboxOption
  onRemove?: () => void
  disabled?: boolean
}) {
  return (
    <Badge variant="secondary" data-slot="combobox-chip" className="max-w-40 gap-0.5 border-input pr-1">
      <span className="truncate">{option.label}</span>
      {onRemove ? (
        <button
          type="button"
          aria-label={`Remove ${option.label}`}
          disabled={disabled}
          onClick={onRemove}
          className="pointer-events-auto flex size-4 shrink-0 items-center justify-center rounded-full opacity-70 outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none"
        >
          <XIcon className="size-3" />
        </button>
      ) : (
        <span className="size-4 shrink-0" />
      )}
    </Badge>
  )
}

/**
 * A searchable select: a trigger like `SelectTrigger` that opens a filterable
 * list. Use it instead of `Select` when the list runs past about 15 options
 * (countries, users, projects, tags) or loads from a server.
 *
 * ```tsx
 * <Combobox
 *   options={[
 *     { value: "lhr1", label: "London" },
 *     { value: "fra1", label: "Frankfurt" },
 *     { value: "iad1", label: "Washington, D.C." },
 *   ]}
 *   defaultValue="lhr1"
 *   name="region"
 *   placeholder="Choose a region"
 * />
 * ```
 *
 * With `multiple`, the value is a `string[]`, the list stays open while you
 * pick, and the choices show on the trigger as removable chips. Chips that do
 * not fit collapse into "+N".
 *
 * ```tsx
 * const [tags, setTags] = React.useState<string[]>(["api"])
 *
 * <Combobox
 *   multiple
 *   options={[
 *     { value: "api", label: "API" },
 *     { value: "web", label: "Web" },
 *     { value: "worker", label: "Worker" },
 *   ]}
 *   value={tags}
 *   onValueChange={setTags}
 *   placeholder="Add tags"
 * />
 * ```
 *
 * For results from a server, set `onSearchChange` and `loading`, and pass the
 * results as `options`. Keep the chosen options in `options` too: the trigger
 * can only label a value it has seen in the list.
 *
 * Inside `FormControl`, pass `field.value` and `field.onChange`; the control's
 * `id`, `aria-invalid` and `aria-describedby` land on the trigger.
 */
function Combobox(props: ComboboxProps) {
  const {
    options,
    placeholder = "Select…",
    searchPlaceholder = "Search…",
    emptyText = "No results.",
    onSearchChange,
    loading = false,
    loadingText = "Loading…",
    name,
    disabled = false,
    size = "default",
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    className,
    id,
    ref,
    onBlur,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  } = props

  const multiple = props.multiple === true
  const [rawValue, setRawValue] = useControllable<string | string[]>(
    props.value,
    props.defaultValue ?? (multiple ? [] : ""),
    props.onValueChange as ((value: string | string[]) => void) | undefined
  )
  const values = React.useMemo(
    () => (Array.isArray(rawValue) ? rawValue : rawValue ? [rawValue] : []),
    [rawValue]
  )

  const [open, setOpenState] = useControllable(openProp, defaultOpen, onOpenChange)
  const [query, setQuery] = React.useState("")
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  // Radix sets `aria-controls` only while open; a combobox carries it always.
  const contentId = React.useId()

  // Remember every option seen, so a chosen value keeps its label after a
  // server search returns results that leave it out.
  const seen = React.useRef(new Map<string, ComboboxOption>())
  for (const option of options) seen.current.set(option.value, option)
  const chosen = values.map((v) => seen.current.get(v) ?? { value: v, label: v })

  const setOpen = (next: boolean) => {
    if (disabled && next) return
    setOpenState(next)
    if (!next && query) {
      setQuery("")
      onSearchChange?.("")
    }
  }

  const choose = (value: string) => {
    if (multiple) {
      setRawValue(values.includes(value) ? values.filter((v) => v !== value) : [...values, value])
    } else {
      setRawValue(value)
      setOpen(false)
    }
  }

  const remove = (value: string) => {
    setRawValue(values.filter((v) => v !== value))
    triggerRef.current?.focus()
  }

  const { areaRef, measureRef, fit } = useFittingChips(chosen.length, values.join("\u0000"))
  const shown = multiple ? chosen.slice(0, fit) : []
  const hidden = multiple ? chosen.length - shown.length : 0
  const single = multiple ? undefined : chosen[0]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div
          data-slot="combobox"
          data-size={size}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            "relative isolate flex w-full min-w-0 items-center gap-2 px-3 text-sm data-[disabled]:opacity-50 data-[size=default]:h-9 data-[size=sm]:h-8",
            className
          )}
        >
          <PopoverTrigger asChild>
            <button
              ref={(node) => {
                triggerRef.current = node
                if (typeof ref === "function") ref(node)
                else if (ref) ref.current = node
              }}
              type="button"
              role="combobox"
              aria-controls={contentId}
              id={id}
              disabled={disabled}
              onBlur={onBlur}
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              aria-describedby={ariaDescribedBy}
              aria-invalid={ariaInvalid}
              onKeyDown={(event) => {
                if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
                  event.preventDefault()
                  setOpen(true)
                }
              }}
              data-slot="combobox-trigger"
              className="absolute inset-0 -z-10 rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40"
            >
              <span className="sr-only">
                {chosen.length ? chosen.map((o) => o.label).join(", ") : placeholder}
              </span>
            </button>
          </PopoverTrigger>

          <div
            ref={areaRef}
            aria-hidden={multiple ? undefined : true}
            className="pointer-events-none relative flex min-w-0 flex-1 items-center gap-1 overflow-hidden whitespace-nowrap"
          >
            {chosen.length === 0 ? (
              <span aria-hidden className="truncate text-muted-foreground">
                {placeholder}
              </span>
            ) : single ? (
              <span className="flex min-w-0 items-center gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground">
                {single.icon}
                <span className="truncate">{single.label}</span>
              </span>
            ) : (
              <>
                {shown.map((option) => (
                  <Chip
                    key={option.value}
                    option={option}
                    disabled={disabled}
                    onRemove={() => remove(option.value)}
                  />
                ))}
                {hidden > 0 ? (
                  <Badge variant="secondary" aria-hidden className="shrink-0 border-input">
                    +{hidden}
                  </Badge>
                ) : null}
              </>
            )}

            {multiple ? (
              <div
                ref={measureRef}
                aria-hidden
                inert
                className="invisible absolute top-0 left-0 flex gap-1"
              >
                {chosen.map((option) => (
                  <Chip key={option.value} option={option} />
                ))}
                <Badge variant="secondary" className="border-input">+{chosen.length}</Badge>
              </div>
            ) : null}
          </div>

          <ChevronDownIcon aria-hidden className="pointer-events-none relative size-4 shrink-0 text-muted-foreground opacity-50" />

          {name
            ? (multiple ? values : [values[0] ?? ""]).map((v, i) => (
                <input key={`${i}-${v}`} type="hidden" name={name} value={v} />
              ))
            : null}
        </div>
      </PopoverAnchor>

      <PopoverContent
        id={contentId}
        align="start"
        aria-label={ariaLabel ?? placeholder}
        className="w-(--radix-popover-trigger-width) min-w-56 p-0"
      >
        <Command
          shouldFilter={onSearchChange ? false : undefined}
          defaultValue={multiple ? undefined : values[0]}
          label={searchPlaceholder}
        >
          <CommandInput
            placeholder={searchPlaceholder}
            value={query}
            onValueChange={(next) => {
              setQuery(next)
              onSearchChange?.(next)
            }}
          />
          <CommandList>
            {loading ? (
              <div data-slot="combobox-loading" className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                <Spinner label={loadingText} />
                <span aria-hidden>{loadingText}</span>
              </div>
            ) : (
              <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">{emptyText}</CommandEmpty>
            )}
            {/* While loading, the previous results are stale: show the spinner alone. */}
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
                      onSelect={() => choose(option.value)}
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
      </PopoverContent>
    </Popover>
  )
}

export { Combobox }
