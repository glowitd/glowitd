"use client"

import * as React from "react"
import { NumberParser } from "@internationalized/number"
import { MinusIcon, PlusIcon } from "lucide-react"

import { numberFormatOptions } from "../lib/number-format"
import { cn } from "../lib/utils"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group"

export type NumberInputProps = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "size" | "inputMode" | "role"
> & {
  /** The value. `null` is an empty field. Pass it with `onValueChange` to control the input. */
  value?: number | null
  /** The starting value when `value` is not passed. Default `null`. */
  defaultValue?: number | null
  /**
   * Called with the new value as the person types a number, steps it, or
   * leaves the field, and with `null` when they empty it. Text that is not a
   * number yet, such as "-", does not call it.
   */
  onValueChange?: (value: number | null) => void
  /**
   * How the value is shown while the field does not have focus, as
   * `DataTable` formats its columns. Default `"number"`. A `percent` value is
   * a fraction: 0.25 shows as "25%" and is typed as "25".
   */
  valueType?: "number" | "currency" | "percent"
  /** ISO 4217 code for a `currency` value. Default `"USD"`. */
  currency?: string
  /** `Intl.NumberFormat` options, laid over the value type's own. */
  format?: Intl.NumberFormatOptions
  /** A BCP 47 locale for showing and reading the value: in `"de"`, "1.234,5" is 1234.5. Default `"en-US"`. */
  locale?: string
  /** The lowest value. The field clamps to it when it loses focus. */
  min?: number
  /** The highest value. The field clamps to it when it loses focus. */
  max?: number
  /**
   * How far ↑, ↓ and the buttons move the value. Default `1`, or `0.01`
   * (one percentage point) for `percent`. Once you pass it, the value is
   * also rounded to its decimals when the field loses focus.
   */
  step?: number
  /** How far Page Up, Page Down and Shift with ↑ or ↓ move the value. Default 10 × `step`. */
  largeStep?: number
  /** Shows the − and + buttons. Default `true`. */
  buttons?: boolean
  /** The buttons' accessible names. Default `"Decrease"` and `"Increase"`. */
  labels?: { decrease?: string; increase?: string }
  /** `"default"` is 36 px tall, `"sm"` is 32 px, as `Input` and `SelectTrigger`. */
  size?: "sm" | "default"
  /** Classes for the `InputGroup` around the input, such as a width. `className` goes on the input. */
  groupClassName?: string
}

/** Rounds away binary noise, so 0.1 + 0.2 is 0.3. */
const tidy = (value: number) => Number.parseFloat(value.toPrecision(12))

/** How many decimals a number is written with: 2 for 0.05, 0 for 10. */
function decimalsOf(value: number): number {
  if (!Number.isFinite(value)) return 0
  const [digits = "", exponent] = String(value).split("e")
  const fraction = digits.split(".")[1]?.length ?? 0
  return Math.max(0, fraction - Number(exponent ?? 0))
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals
  return tidy(Math.round(tidy(value * factor)) / factor)
}

function clamp(value: number, min: number | undefined, max: number | undefined): number {
  if (max !== undefined && value > max) return max
  if (min !== undefined && value < min) return min
  return value
}

/** Calls `fn` now, then again every 60 ms after a 400 ms pause, until `stop`. */
function useRepeat() {
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const stop = React.useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
  }, [])
  const start = React.useCallback(
    (fn: () => boolean) => {
      stop()
      if (!fn()) return
      const tick = (delay: number) => {
        timer.current = setTimeout(() => {
          if (fn()) tick(60)
          else timer.current = null
        }, delay)
      }
      tick(400)
    },
    [stop]
  )
  React.useEffect(() => stop, [stop])
  return { start, stop }
}

/**
 * A number field: an `InputGroup` with a − button before the input and a +
 * button after it. Its value is a `number | null`, never a string, and an
 * empty field is `null`. Use it for every number a person types, never an
 * `<input type="number">`, which changes on the mouse wheel, accepts "e" and
 * refuses a decimal comma.
 *
 * While the field does not have focus it shows the value formatted for
 * `locale`, as `DataTable` formats a column of the same `valueType`; with
 * focus, it shows the plain number to edit. It reads what is typed in
 * `locale`, so in `"de"` "1.234,5" is 1234.5. It clamps to `min` and `max`
 * when it loses focus, not while the person types, so typing "1" on the way
 * to "15" with `min={10}` is left alone.
 *
 * The input is a `spinbutton`: ↑ and ↓ move by `step`, Page Up, Page Down and
 * Shift with an arrow by `largeStep`, and Home and End go to `min` and `max`.
 * The mouse wheel never changes it. Holding a button repeats.
 *
 * ```tsx
 * <NumberInput
 *   aria-label="Monthly budget"
 *   valueType="currency"
 *   currency="EUR"
 *   locale="de"
 *   min={0}
 *   step={0.01}
 *   defaultValue={1234.5}
 * />
 * ```
 *
 * With `name`, a hidden input holds the plain number ("1234.5", or "" when
 * empty), so a Server Action reads it with `Number()` whatever the locale.
 * In a `Field`, wrap it in `FieldControl`. A fragment of a form like the one
 * in `Field`'s example, where `state` comes from `useActionState`:
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Replicas</FieldLabel>
 *   <FieldControl>
 *     <NumberInput name="replicas" min={1} max={20} defaultValue={state.values?.replicas ?? 2} />
 *   </FieldControl>
 *   <FieldError>{state.errors?.replicas}</FieldError>
 * </Field>
 * ```
 *
 * Inside `FormControl`, pass `field.value`, `field.onChange`, `field.onBlur`
 * and `field.ref`: the form's value is the `number | null`.
 */
function NumberInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  valueType = "number",
  currency,
  format,
  locale = "en-US",
  min,
  max,
  step: stepProp,
  largeStep: largeStepProp,
  buttons = true,
  labels,
  size = "default",
  name,
  disabled,
  readOnly,
  className,
  groupClassName,
  ref,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: NumberInputProps) {
  const step = stepProp ?? (valueType === "percent" ? 0.01 : 1)
  const largeStep = largeStepProp ?? tidy(step * 10)

  const [own, setOwn] = React.useState<number | null>(defaultValue)
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : own
  // The latest value, ahead of the next render, for keys and a held button.
  const valueRef = React.useRef(value)
  valueRef.current = value

  /** The text being edited while the field has focus; `null` shows the formatted value. */
  const [text, setText] = React.useState<string | null>(null)

  const formatKey = JSON.stringify(format ?? null)
  const { formatter, plain, parser } = React.useMemo(() => {
    const options = numberFormatOptions(valueType, { currency, format })
    const formatter = new Intl.NumberFormat(locale, options)
    // The plain number to edit: no grouping and no symbol, in the locale's digits and decimal sign.
    const plainFormat = new Intl.NumberFormat(locale, {
      useGrouping: false,
      maximumFractionDigits: 16,
      numberingSystem: formatter.resolvedOptions().numberingSystem,
    })
    const plain = (n: number) => plainFormat.format(tidy(valueType === "percent" ? n * 100 : n))
    // Reads both the plain and the formatted text, keeping every decimal typed.
    const parser = new NumberParser(locale, {
      ...options,
      minimumFractionDigits: 0,
      maximumFractionDigits: 16,
    })
    return { formatter, plain, parser }
    // `format` is compared by content, so an inline object does not rebuild these.
  }, [locale, valueType, currency, formatKey])

  const formatted = value === null ? "" : formatter.format(value)
  const editing = text !== null
  const locked = disabled || readOnly

  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )

  const setValue = (next: number | null) => {
    if (Object.is(next, valueRef.current)) return
    valueRef.current = next
    if (!controlled) setOwn(next)
    onValueChange?.(next)
  }

  /** Clamped, and rounded to `step`'s decimals when `step` was passed. */
  const normalise = (n: number | null): number | null => {
    if (n === null) return null
    const rounded = stepProp === undefined ? n : roundTo(n, decimalsOf(stepProp))
    return clamp(rounded, min, max)
  }

  /** The typed text as a value: empty is `null`, and text that is not a number keeps the last value. */
  const commitText = () => {
    const typed = (text ?? "").trim()
    const parsed = typed === "" ? null : parser.parse(typed)
    const next = normalise(parsed === null || Number.isNaN(parsed) ? valueRef.current : parsed)
    setValue(next)
    return next
  }

  /** Moves the value by `delta`. Returns whether it changed, so a held button stops at a limit. */
  const stepBy = (delta: number): boolean => {
    const current = valueRef.current
    let next: number
    if (current === null) {
      // From empty, start at 0, or at the nearest limit when 0 is outside them.
      next = clamp(0, min, max)
    } else {
      next = clamp(roundTo(current + delta, Math.max(decimalsOf(step), decimalsOf(current))), min, max)
    }
    return moveTo(next)
  }

  /** Sets a stepped value, and the text being edited with it. Returns whether it changed. */
  const moveTo = (next: number): boolean => {
    if (Object.is(next, valueRef.current)) return false
    setValue(next)
    if (inputRef.current && document.activeElement === inputRef.current) setText(plain(next))
    return true
  }

  const repeat = useRepeat()
  const atMin = value !== null && min !== undefined && value <= min
  const atMax = value !== null && max !== undefined && value >= max
  // A disabled button gets no `pointerup`, so stop repeating when one reaches its limit.
  React.useEffect(() => {
    if (atMin || atMax || locked) repeat.stop()
  }, [atMin, atMax, locked, repeat])

  const button = (direction: 1 | -1) => {
    const label =
      direction > 0 ? (labels?.increase ?? "Increase") : (labels?.decrease ?? "Decrease")
    return (
      <InputGroupAddon align={direction > 0 ? "end" : "start"}>
        <InputGroupButton
          aria-label={label}
          size={size === "sm" ? "icon-xs" : "icon-sm"}
          // Out of the tab order, as the arrow keys do the same from the input.
          tabIndex={-1}
          disabled={locked || (direction > 0 ? atMax : atMin)}
          onPointerDown={(event) => {
            if (event.button !== 0) return
            // Keep focus where it is, so the input keeps the text being edited.
            event.preventDefault()
            repeat.start(() => stepBy(direction * step))
          }}
          onPointerUp={repeat.stop}
          onPointerLeave={repeat.stop}
          onPointerCancel={repeat.stop}
          onClick={(event) => {
            // A pointer stepped on `pointerdown`; a click from a screen reader or keyboard has no detail.
            if (event.detail === 0) stepBy(direction * step)
          }}
        >
          {direction > 0 ? <PlusIcon /> : <MinusIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    )
  }

  const wholeNumbers =
    valueType === "number" && stepProp !== undefined && Number.isInteger(stepProp) && min !== undefined && min >= 0

  return (
    <InputGroup data-slot="number-input" className={cn(size === "sm" && "h-8", groupClassName)}>
      {buttons ? button(-1) : null}
      <InputGroupInput
        {...props}
        ref={setRefs}
        type="text"
        role="spinbutton"
        inputMode={wholeNumbers ? "numeric" : "decimal"}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        disabled={disabled}
        readOnly={readOnly}
        aria-readonly={readOnly || undefined}
        aria-valuenow={value ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={value === null ? undefined : formatted}
        value={editing ? text : formatted}
        onFocus={(event) => {
          setText(value === null ? "" : plain(value))
          onFocus?.(event)
        }}
        onBlur={(event) => {
          if (editing) commitText()
          setText(null)
          onBlur?.(event)
        }}
        onChange={(event) => {
          const next = event.target.value
          // Refuse what cannot become a number: "e", a second decimal sign, a minus below a `min` of 0.
          if (!parser.isValidPartialNumber(next, min, max)) return
          setText(next)
          const typed = next.trim()
          if (typed === "") {
            setValue(null)
            return
          }
          const parsed = parser.parse(typed)
          if (!Number.isNaN(parsed)) setValue(parsed)
        }}
        onKeyDown={(event) => {
          if (!locked && !event.nativeEvent.isComposing) {
            const { key, shiftKey } = event
            let handled = true
            if (key === "ArrowUp") stepBy(shiftKey ? largeStep : step)
            else if (key === "ArrowDown") stepBy(-(shiftKey ? largeStep : step))
            else if (key === "PageUp") stepBy(largeStep)
            else if (key === "PageDown") stepBy(-largeStep)
            else if (key === "Home" && min !== undefined) moveTo(min)
            else if (key === "End" && max !== undefined) moveTo(max)
            else handled = false
            if (handled) event.preventDefault()
            if (key === "Enter" && editing) {
              // Enter settles the typed text as leaving the field would,
              // before the form submits or a handler of `onKeyDown` reads the value.
              const next = commitText()
              setText(next === null ? "" : plain(next))
            }
          }
          onKeyDown?.(event)
        }}
        className={cn("tabular-nums", className)}
      />
      {buttons ? button(1) : null}
      {name ? <input type="hidden" name={name} value={value === null ? "" : String(value)} disabled={disabled} /> : null}
    </InputGroup>
  )
}

export { NumberInput }
