"use client"

// The only module that imports `input-otp`. Its slot render function and prop
// types stay in here, so no `input-otp` type reaches a public signature and the
// engine can be replaced without breaking apps.

import * as React from "react"
import { OTPInput, REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp"

import { cn } from "../lib/utils"

export type InputOTPProps = {
  /** How many characters the code has. Default 6. Keep it in step with the server. */
  length?: number
  /**
   * How the slots are grouped, for example `[3, 3]`, with a separator drawn
   * between groups. The groups must add up to `length`; otherwise the slots
   * are drawn as one group.
   */
  groups?: number[]
  /** Which characters the input accepts. Default `"digits"`. */
  pattern?: "digits" | "alphanumeric"
  /** The code typed so far. Set it to control the input. */
  value?: string
  /** The starting code, when the input keeps its own state. */
  defaultValue?: string
  /** Called with the code after every change. */
  onValueChange?: (value: string) => void
  /** Called with the code once every slot is filled. */
  onComplete?: (code: string) => void
  /** The input's `name`, so a native form submission or a Server Action receives the code. */
  name?: string
  disabled?: boolean
  /** Goes on the one real `<input>`, so a `<Label htmlFor>`, `FieldControl` or `FormControl` names it. */
  id?: string
  ref?: React.Ref<HTMLInputElement>
  onBlur?: React.FocusEventHandler<HTMLInputElement>
  autoFocus?: boolean
  /** Classes for the row of slots. */
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

/** Controlled when `value` is defined, otherwise keeps its own state. */
function useControllable(
  value: string | undefined,
  defaultValue: string,
  onChange?: (value: string) => void
) {
  const [own, setOwn] = React.useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : own
  const set = React.useCallback(
    (next: string) => {
      if (!controlled) setOwn(next)
      onChange?.(next)
    },
    [controlled, onChange]
  )
  return [current, set] as const
}

/** The slot sizes, or one group of `length` when `groups` does not add up. */
function groupSizes(length: number, groups?: number[]) {
  if (!groups?.length) return [length]
  const valid = groups.every((n) => Number.isInteger(n) && n > 0)
  const total = groups.reduce((sum, n) => sum + n, 0)
  return valid && total === length ? groups : [length]
}

/**
 * Pasted text keeps only the characters a code can hold, so "123 456",
 * "123-456" and a code copied with a trailing newline all paste whole.
 */
const stripSeparators = (pasted: string) => pasted.replace(/[\s-]/g, "")

/**
 * A one-time code input: one slot per character, drawn over a single real
 * `<input>`. Typing, pasting a whole code, Backspace across slots, the arrow
 * keys, and SMS and password-manager autofill all work, because the browser
 * sees one ordinary text field with `autoComplete="one-time-code"`.
 *
 * ```tsx
 * <Field>
 *   <FieldLabel>Verification code</FieldLabel>
 *   <FieldControl>
 *     <InputOTP name="code" groups={[3, 3]} onComplete={(code) => verify(code)} />
 *   </FieldControl>
 *   <FieldDescription>Enter the 6-digit code from your authenticator app.</FieldDescription>
 * </Field>
 * ```
 *
 * It is a real field: `name` goes on the input, so a Server Action receives
 * the code, and inside `FieldControl` or `FormControl` it takes the field's
 * `id`, `aria-describedby` and `aria-invalid`. With react-hook-form, pass
 * `field.value` and `field.onChange` as `value` and `onValueChange`.
 *
 * `length` is presentational: the server decides how long a code is (Better
 * Auth's `digits` and `otpLength`), so keep the two in step. A backup code is
 * not a one-time code; use an `Input` for it.
 */
function InputOTP({
  length = 6,
  groups,
  pattern = "digits",
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  name,
  disabled,
  id,
  ref,
  onBlur,
  autoFocus,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: InputOTPProps) {
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const sizes = groupSizes(length, groups)
  const invalid = ariaInvalid === true || ariaInvalid === "true"
  const digits = pattern === "digits"

  return (
    <OTPInput
      ref={ref}
      maxLength={length}
      value={value}
      onChange={setValue}
      onComplete={onComplete}
      pattern={digits ? REGEXP_ONLY_DIGITS : REGEXP_ONLY_DIGITS_AND_CHARS}
      inputMode={digits ? "numeric" : "text"}
      autoComplete="one-time-code"
      autoCapitalize="off"
      autoCorrect="off"
      pasteTransformer={stripSeparators}
      name={name}
      disabled={disabled}
      id={id}
      onBlur={onBlur}
      autoFocus={autoFocus}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid}
      containerClassName={cn(
        "flex items-center gap-2 has-disabled:opacity-50",
        disabled && "cursor-not-allowed",
        className
      )}
      render={({ slots }) => {
        let start = 0
        return sizes.map((size, group) => {
          const groupSlots = slots.slice(start, start + size)
          const offset = start
          start += size
          return (
            <React.Fragment key={group}>
              {group > 0 ? (
                <span
                  aria-hidden="true"
                  data-slot="input-otp-separator"
                  className="bg-muted-foreground h-px w-2.5 shrink-0"
                />
              ) : null}
              <div data-slot="input-otp-group" className="flex items-center">
                {groupSlots.map((slot, index) => (
                  <div
                    key={offset + index}
                    data-slot="input-otp-slot"
                    data-active={slot.isActive || undefined}
                    data-invalid={invalid || undefined}
                    className={cn(
                      "border-input bg-field text-foreground relative flex size-9 items-center justify-center border-y border-r text-base shadow-xs transition-[color,box-shadow] outline-none first:rounded-l-md first:border-l last:rounded-r-md md:text-sm",
                      digits ? "tabular-nums" : "font-mono",
                      "data-[active]:border-ring data-[active]:ring-ring/50 data-[active]:z-10 data-[active]:ring-[3px]",
                      "data-[invalid]:border-destructive data-[invalid]:data-[active]:ring-field-invalid"
                    )}
                  >
                    {slot.char}
                    {slot.hasFakeCaret ? (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <span className="bg-foreground h-4 w-px animate-pulse motion-reduce:animate-none" />
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            </React.Fragment>
          )
        })
      }}
    />
  )
}

export { InputOTP }
