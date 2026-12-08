"use client"

import * as React from "react"
import { CircleAlertIcon } from "lucide-react"

import { cn } from "../lib/utils"
import {
  fillWizardLabel,
  isWizardStepReachable,
  mergeWizardLabels,
  resolveWizardStep,
  type StepperStep,
  type WizardLabels,
  type WizardLabelsInput,
  type WizardStepConfig,
} from "../lib/wizard-model"
import { Alert, AlertDescription } from "./alert"
import { Button } from "./button"
import { Spinner } from "./spinner"
import { Stepper } from "./stepper"

export type WizardProps = Omit<React.ComponentProps<"form">, "onSubmit" | "children"> & {
  /** Every step, in order. Compute it from earlier answers for a flow that branches. */
  steps: WizardStepConfig[]
  /**
   * The current step's id, to control the wizard: spread `useWizardUrlState()`
   * to keep it in the URL, or pass state of your own. A step the reader cannot
   * reach resolves as `parseWizardStep` resolves it, and the wizard reports the
   * step it shows through `onStepChange` with `replace: true`.
   */
  step?: string
  /** The first step to show, when the wizard is not controlled. Default: the first step that is not complete. */
  defaultStep?: string
  /** Called with each step the wizard moves to. `replace` is `true` when it corrects a step it could not show. */
  onStepChange?: (step: string, options: { replace: boolean }) => void
  /**
   * The steps the app has saved, so a reader who leaves can come back to the
   * same place. The wizard adds the steps completed during this visit.
   */
  completed?: readonly string[]
  /**
   * `true` (the default): a reader moves forward only with Next or Skip, and a
   * URL cannot skip ahead. `false`: the stepper's every step is a button, and
   * Finish needs every required step complete.
   */
  linear?: boolean
  /**
   * Runs when the reader presses Next, or Finish, with the form's data for the
   * current step. May be async. Throw to stay on the step: the message shows
   * in an alert above the footer, and focus moves to it.
   */
  onNext?: (step: string, data: FormData) => void | Promise<unknown>
  /** Runs after `onNext` when the reader presses Finish. May be async, and throws the same way. */
  onComplete?: (data: FormData) => void | Promise<unknown>
  /** Where the stepper sits: above the step (default), or in a column beside it from `md` up. */
  orientation?: "horizontal" | "vertical"
  /** Replaces any of the built-in strings. See `WIZARD_LABELS`. */
  labels?: WizardLabelsInput
  /** A `WizardStep` for each step, and a `WizardFooter`. */
  children: React.ReactNode
}

/** What `useWizard()` returns, for controls of your own. */
export type WizardState = {
  /** The current step's id. */
  step: string
  steps: WizardStepConfig[]
  /** The current step's position, from 0. */
  index: number
  /** Runs `onNext` for the current step and moves on, or finishes on the last step. */
  next: () => Promise<void>
  back: () => void
  /** Moves past an optional step without running `onNext`. */
  skip: () => void
  /** Goes to a step, if the reader can reach it. */
  goTo: (id: string) => void
  isFirst: boolean
  isLast: boolean
  /** The ids of the complete steps, in order: the app's `completed` and this visit's. */
  completed: string[]
  /** `true` while `onNext` or `onComplete` runs. */
  pending: boolean
  /** The message from the last `onNext` or `onComplete` that threw, until the step changes. */
  error: string | null
}

type WizardContextValue = WizardState & {
  labels: WizardLabels
  registerHeading: (id: string, element: HTMLElement | null) => void
  alertRef: React.RefObject<HTMLDivElement | null>
}

const WizardContext = React.createContext<WizardContextValue | null>(null)

function useWizardContext(part: string) {
  const context = React.useContext(WizardContext)
  if (!context) throw new Error(`${part} must be used inside <Wizard>`)
  return context
}

/** A thrown value's message, as the wizard shows it. */
function messageOf(cause: unknown, fallback: string): string {
  if (typeof cause === "string" && cause.trim()) return cause
  if (cause && typeof cause === "object") {
    const message = (cause as { message?: unknown }).message
    if (typeof message === "string" && message.trim()) return message
  }
  return fallback
}

const addTo = (list: string[], id: string) => (list.includes(id) ? list : [...list, id])

/**
 * A multi-step flow: onboarding, checkout, an import, a setup. It renders a
 * `Stepper`, the current `WizardStep` and a `WizardFooter`, inside one
 * `<form>`, so Enter in a field presses Next.
 *
 * ```tsx
 * "use client"
 * import { Wizard, WizardFooter, WizardStep, useWizardUrlState } from "@glowitd/ui"
 * import { saveStep } from "@/app/onboarding/actions"
 *
 * const steps = [
 *   { id: "profile", label: "Profile" },
 *   { id: "team", label: "Team" },
 *   { id: "invite", label: "Invite", optional: true },
 * ]
 *
 * export function Onboarding() {
 *   return (
 *     <Wizard
 *       steps={steps}
 *       {...useWizardUrlState()}
 *       onNext={async (step, data) => {
 *         const result = await saveStep(step, data)
 *         if (result.error) throw new Error(result.error)
 *       }}
 *     >
 *       <WizardStep id="profile">…</WizardStep>
 *       <WizardStep id="team">…</WizardStep>
 *       <WizardStep id="invite">…</WizardStep>
 *       <WizardFooter />
 *     </Wizard>
 *   )
 * }
 * ```
 *
 * The wizard owns navigation, never data. Each step's fields live where the
 * app keeps them: one `useForm` across every step, a Server Action per step,
 * or a draft on the server. `onNext` receives the current step's `FormData`;
 * throw from it to keep the reader on the step.
 *
 * While `onNext` runs, Next shows a spinner and Back is disabled. If it
 * throws, the message shows in an `Alert` above the footer and focus moves to
 * the alert. On every step change, focus moves to the new step's heading,
 * which a screen reader announces as "Step 2 of 3: Team".
 *
 * In a `linear` wizard (the default) the reader can go back to any complete
 * step, and forward only with Next, or Skip on an `optional` step. A skipped
 * step does not count as complete, but the reader can return to it.
 * `completed` comes from the app, because only the app knows what it saved;
 * without it, the wizard tracks completion for the current visit.
 *
 * Buttons of your own inside a step need `type="button"`, or they submit the
 * wizard's form and press Next.
 */
function Wizard(props: WizardProps) {
  const {
    steps,
    step: stepProp,
    defaultStep,
    onStepChange,
    completed: completedProp,
    linear = true,
    onNext,
    onComplete,
    orientation = "horizontal",
    labels: labelsInput,
    className,
    children,
    ...rest
  } = props
  // `useWizardUrlState()` passes `step: undefined` when the URL has none: the
  // wizard is still controlled, and writes the step it resolves to the URL.
  const controlled = "step" in props
  const labels = mergeWizardLabels(labelsInput)

  const [visit, setVisit] = React.useState<string[]>([])
  const [skipped, setSkipped] = React.useState<string[]>([])
  const completedSet = React.useMemo(
    () => new Set([...(completedProp ?? []), ...visit]),
    [completedProp, visit]
  )
  const completed = React.useMemo(
    () => steps.filter((item) => completedSet.has(item.id)).map((item) => item.id),
    [steps, completedSet]
  )
  // The steps a reader has got past: complete or skipped.
  const passed = React.useMemo(() => [...completed, ...skipped], [completed, skipped])
  const reach = { completed: passed, linear }

  const [inner, setInner] = React.useState(defaultStep)
  const step = resolveWizardStep(steps, controlled ? stepProp : inner, reach)
  const index = steps.findIndex((item) => item.id === step)
  const current = steps[index]!
  const isFirst = index === 0
  const isLast = index === steps.length - 1

  const [pending, setPending] = React.useState(false)
  const running = React.useRef(false)
  const [error, setError] = React.useState<{ message: string; key: number } | null>(null)

  const formRef = React.useRef<HTMLFormElement>(null)
  const alertRef = React.useRef<HTMLDivElement>(null)
  const headings = React.useRef(new Map<string, HTMLElement>())
  const registerHeading = React.useCallback((id: string, element: HTMLElement | null) => {
    if (element) headings.current.set(id, element)
    else headings.current.delete(id)
  }, [])

  const notify = React.useRef(onStepChange)
  React.useEffect(() => {
    notify.current = onStepChange
  })

  // A controlled step the wizard cannot show, or none at all, is corrected
  // where it came from: in the URL, a replace, so Back does not return to it.
  React.useEffect(() => {
    if (controlled && stepProp !== step) notify.current?.(step, { replace: true })
  }, [controlled, stepProp, step])

  // Focus the new step's heading on every change after the first render, so
  // a screen reader announces where the reader is.
  const shown = React.useRef(step)
  React.useEffect(() => {
    if (shown.current === step) return
    shown.current = step
    setError(null)
    headings.current.get(step)?.focus()
  }, [step])

  React.useEffect(() => {
    if (error) alertRef.current?.focus()
  }, [error])

  const change = (id: string) => {
    if (!controlled) setInner(id)
    notify.current?.(id, { replace: false })
  }

  const fail = (cause: unknown) =>
    setError((last) => ({ message: messageOf(cause, labels.failed), key: (last?.key ?? 0) + 1 }))

  const advance = async (data: FormData) => {
    if (running.current) return
    running.current = true
    setPending(true)
    setError(null)
    try {
      await onNext?.(step, data)
      setVisit((list) => addTo(list, step))
      if (!isLast) {
        change(steps[index + 1]!.id)
        return
      }
      const missing = steps.filter(
        (item) => !item.optional && item.id !== step && !completedSet.has(item.id)
      )
      if (missing.length) {
        throw new Error(
          fillWizardLabel(labels.incomplete, { steps: missing.map((item) => item.label).join(", ") })
        )
      }
      await onComplete?.(data)
    } catch (cause) {
      fail(cause)
    } finally {
      running.current = false
      setPending(false)
    }
  }

  const next = () => advance(formRef.current ? new FormData(formRef.current) : new FormData())

  const back = () => {
    if (running.current || isFirst) return
    change(steps[index - 1]!.id)
  }

  const skip = () => {
    if (running.current || !current.optional || isLast) return
    setSkipped((list) => addTo(list, step))
    change(steps[index + 1]!.id)
  }

  const goTo = (id: string) => {
    if (running.current || id === step || !isWizardStepReachable(steps, id, reach)) return
    change(id)
  }

  const stepperSteps: StepperStep[] = steps.map((item) => ({
    ...item,
    state: item.id === step ? "current" : completedSet.has(item.id) ? "complete" : "upcoming",
    clickable: item.id !== step && !pending && isWizardStepReachable(steps, item.id, reach),
  }))

  const value: WizardContextValue = {
    step,
    steps,
    index,
    next,
    back,
    skip,
    goTo,
    isFirst,
    isLast,
    completed,
    pending,
    error: error?.message ?? null,
    labels,
    registerHeading,
    alertRef,
  }

  return (
    <WizardContext.Provider value={value}>
      <form
        ref={formRef}
        data-slot="wizard"
        data-orientation={orientation}
        aria-busy={pending || undefined}
        className={cn(
          "grid min-w-0 gap-8",
          orientation === "vertical" && "md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]",
          className
        )}
        onSubmit={(event) => {
          event.preventDefault()
          void advance(new FormData(event.currentTarget))
        }}
        {...rest}
      >
        <Stepper steps={stepperSteps} orientation={orientation} onStepClick={goTo} labels={labelsInput} />
        <div data-slot="wizard-body" className="grid min-w-0 content-start gap-6">
          {children}
        </div>
      </form>
    </WizardContext.Provider>
  )
}

export type WizardStepProps = Omit<React.ComponentProps<"section">, "id" | "title"> & {
  /** The id of the step in `steps` this is the content of. */
  id: string
  /** The heading. Default: the step's `label`. */
  title?: React.ReactNode
  /** A line under the heading. Default: the step's `description`. */
  description?: React.ReactNode
  /** The heading's level. Default `h2`. */
  as?: "h1" | "h2" | "h3" | "h4"
}

/**
 * One step's content. It renders only while its step is current, under a
 * heading that takes focus when the step changes.
 *
 * ```tsx
 * <WizardStep id="team" description="You can rename it later.">
 *   <Field>
 *     <FieldLabel>Team name</FieldLabel>
 *     <FieldControl>
 *       <Input name="team" />
 *     </FieldControl>
 *   </Field>
 * </WizardStep>
 * ```
 *
 * The heading is an `h2`, under the page's `h1`. A screen reader reads it as
 * "Step 2 of 3: Team"; the step count is visually hidden, because the stepper
 * already shows it. Pass `as="h3"` when the wizard sits under an `h2`, or
 * `as="h1"` when the step's heading is the page's only one.
 *
 * A step that is not current is unmounted, so only its fields are in the
 * `FormData` that `onNext` receives. react-hook-form keeps a field's value
 * when it unmounts, so one `useForm` can hold every step.
 */
function WizardStep({
  id,
  title,
  description,
  as: Heading = "h2",
  className,
  children,
  ...props
}: WizardStepProps) {
  const wizard = useWizardContext("WizardStep")
  const headingId = React.useId()
  const register = wizard.registerHeading
  const ref = React.useCallback((element: HTMLElement | null) => register(id, element), [register, id])
  if (wizard.step !== id) return null

  const config = wizard.steps[wizard.index]!
  const text = description ?? config.description

  return (
    <section
      data-slot="wizard-step"
      aria-labelledby={headingId}
      className={cn("grid min-w-0 gap-6", className)}
      {...props}
    >
      <div className="grid gap-1.5">
        <Heading
          ref={ref}
          id={headingId}
          tabIndex={-1}
          className="text-foreground text-lg leading-snug font-semibold outline-none"
        >
          <span className="sr-only">
            {fillWizardLabel(wizard.labels.stepOf, {
              current: wizard.index + 1,
              total: wizard.steps.length,
            })}
            :{" "}
          </span>
          {title ?? config.label}
        </Heading>
        {text ? <p className="text-muted-foreground text-sm text-pretty">{text}</p> : null}
      </div>
      {children}
    </section>
  )
}

export type WizardFooterProps = Omit<React.ComponentProps<"div">, "children">

/**
 * The wizard's buttons: Back on the left; Next on the right, which reads
 * Finish on the last step; and Skip beside Next on an optional step. Above
 * them, the message from an `onNext` or `onComplete` that threw.
 *
 * ```tsx
 * <Wizard steps={steps} onNext={save}>
 *   <WizardStep id="profile">…</WizardStep>
 *   <WizardStep id="team">…</WizardStep>
 *   <WizardFooter />
 * </Wizard>
 * ```
 *
 * Next is the form's submit button, so Enter in a field presses it. For
 * controls of your own, leave it out and call `useWizard()`.
 */
function WizardFooter({ className, ...props }: WizardFooterProps) {
  const wizard = useWizardContext("WizardFooter")
  const { labels, pending } = wizard
  const optional = wizard.steps[wizard.index]?.optional && !wizard.isLast

  return (
    <div data-slot="wizard-footer" className={cn("grid gap-4", className)} {...props}>
      {wizard.error ? (
        <Alert ref={wizard.alertRef} variant="destructive" tabIndex={-1} className="outline-none">
          <CircleAlertIcon />
          <AlertDescription>{wizard.error}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        {wizard.isFirst ? null : (
          <Button type="button" variant="outline" disabled={pending} onClick={wizard.back}>
            {labels.back}
          </Button>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {optional ? (
            <Button type="button" variant="ghost" disabled={pending} onClick={wizard.skip}>
              {labels.skip}
            </Button>
          ) : null}
          <Button type="submit" disabled={pending}>
            {pending ? <Spinner className="text-current" /> : null}
            {wizard.isLast ? labels.finish : labels.next}
          </Button>
        </div>
      </div>
    </div>
  )
}

/**
 * The wizard's state and actions, for controls of your own inside a `Wizard`.
 *
 * ```tsx
 * "use client"
 * import { Button, useWizard } from "@glowitd/ui"
 *
 * export function SaveAndExit() {
 *   const { next, pending } = useWizard()
 *   return (
 *     <Button type="button" variant="ghost" disabled={pending} onClick={() => void next()}>
 *       Save and continue
 *     </Button>
 *   )
 * }
 * ```
 *
 * `next()` runs `onNext` with the form's current data, as Next does. `goTo`
 * ignores a step the reader cannot reach yet. Throws outside a `Wizard`.
 */
function useWizard(): WizardState {
  const { labels: _labels, registerHeading: _register, alertRef: _alert, ...state } =
    useWizardContext("useWizard()")
  return state
}

export { Wizard, WizardStep, WizardFooter, useWizard }
