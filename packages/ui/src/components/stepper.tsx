import * as React from "react"
import { CheckIcon, CircleAlertIcon } from "lucide-react"

import { cn } from "../lib/utils"
import {
  fillWizardLabel,
  mergeWizardLabels,
  type StepperStep,
  type StepperStepState,
  type WizardLabelsInput,
} from "../lib/wizard-model"
import { Progress } from "./progress"

export type StepperProps = Omit<React.ComponentProps<"div">, "children"> & {
  steps: StepperStep[]
  /** Default `"horizontal"`. A horizontal stepper narrower than 42rem collapses to one line and a bar. */
  orientation?: "horizontal" | "vertical"
  /** Makes the complete and error steps buttons. A step's `clickable` overrides that. */
  onStepClick?: (id: string) => void
  /** Replaces any of the built-in strings. See `WIZARD_LABELS`. */
  labels?: WizardLabelsInput
}

const INDICATOR: Record<StepperStepState, string> = {
  complete: "border-primary bg-primary text-primary-foreground",
  current: "border-brand text-brand border-2",
  upcoming: "border-input text-muted-foreground",
  error: "border-destructive bg-destructive text-destructive-foreground",
}

const LABEL: Record<StepperStepState, string> = {
  complete: "text-foreground",
  current: "text-foreground",
  upcoming: "text-muted-foreground",
  error: "text-destructive",
}

/**
 * The row or column of steps that shows where a reader is in a multi-step
 * process. It holds no state: give each step its `state`. `Wizard` renders
 * one for you; use it alone for progress the reader does not drive, such as
 * an order's status.
 *
 * ```tsx
 * <Stepper
 *   steps={[
 *     { id: "placed", label: "Order placed", state: "complete" },
 *     { id: "packed", label: "Packed", state: "current" },
 *     { id: "shipped", label: "Shipped" },
 *     { id: "delivered", label: "Delivered" },
 *   ]}
 * />
 * ```
 *
 * It renders an `<ol>`, with `aria-current="step"` on the current step. Each
 * state shows as an icon and as text as well as a colour: a check mark for
 * complete, an alert icon for an error, and "(optional)" after an optional
 * step's label. A screen reader hears "(complete)" or "(needs attention)"
 * after the label.
 *
 * With `onStepClick`, complete and error steps are buttons and the rest are
 * plain text; set `clickable` on a step to change that. A horizontal stepper
 * whose container is narrower than 42rem collapses to "Step 2 of 4 · Packed"
 * over a `Progress` bar, because four or more labels do not fit on a phone.
 * It reads its container, not the viewport, so it collapses inside a
 * `Dialog` or `AuthLayout` too.
 *
 * It is not a client module, so a Server Component can render it without
 * `onStepClick`.
 */
function Stepper({
  steps,
  orientation = "horizontal",
  onStepClick,
  labels: labelsInput,
  className,
  ...props
}: StepperProps) {
  const labels = mergeWizardLabels(labelsInput)
  const horizontal = orientation === "horizontal"
  // The step the collapsed view names: the current one, else the first not
  // complete, else the last.
  const marked = steps.findIndex((step) => step.state === "current")
  const pending = steps.findIndex((step) => step.state !== "complete")
  const currentIndex = marked >= 0 ? marked : pending >= 0 ? pending : steps.length - 1
  const current = steps[currentIndex]
  const summaryId = React.useId()

  return (
    <div
      data-slot="stepper"
      data-orientation={orientation}
      className={cn(horizontal && "@container", className)}
      {...props}
    >
      <ol
        aria-label={labels.steps}
        className={cn(
          horizontal ? "hidden items-start gap-3 @2xl:flex" : "flex flex-col"
        )}
      >
        {steps.map((step, index) => {
          const state = step.state ?? "upcoming"
          const clickable =
            onStepClick !== undefined &&
            (step.clickable ?? (state === "complete" || state === "error"))
          const last = index === steps.length - 1
          const body = (
            <>
              <span
                aria-hidden
                data-slot="stepper-indicator"
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium tabular-nums [&_svg]:size-4",
                  INDICATOR[state]
                )}
              >
                {state === "complete" ? (
                  <CheckIcon />
                ) : state === "error" ? (
                  <CircleAlertIcon />
                ) : (
                  index + 1
                )}
              </span>
              <span className="grid min-w-0 gap-0.5 pt-1.5">
                <span
                  className={cn(
                    "text-sm leading-tight font-medium",
                    LABEL[state],
                    clickable && "group-hover:underline underline-offset-4"
                  )}
                >
                  {step.label}
                  {step.optional ? (
                    <span className="text-muted-foreground font-normal"> {labels.optional}</span>
                  ) : null}
                  {state === "complete" || state === "error" ? (
                    <span className="sr-only"> {state === "complete" ? labels.complete : labels.error}</span>
                  ) : null}
                </span>
                {step.description ? (
                  <span className="text-muted-foreground text-xs text-pretty">{step.description}</span>
                ) : null}
              </span>
            </>
          )

          return (
            <li
              key={step.id}
              data-slot="stepper-step"
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
              className={cn(
                "relative flex min-w-0",
                horizontal ? "flex-1 items-start gap-3 last:flex-none" : "pb-6 last:pb-0"
              )}
            >
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onStepClick?.(step.id)}
                  className="group focus-visible:ring-ring/50 -m-1 flex min-w-0 items-start gap-3 rounded-md p-1 text-left outline-none focus-visible:ring-[3px]"
                >
                  {body}
                </button>
              ) : (
                <div className="flex min-w-0 items-start gap-3">{body}</div>
              )}
              {last ? null : (
                <span
                  aria-hidden
                  data-slot="stepper-connector"
                  className={cn(
                    state === "complete" ? "bg-brand" : "bg-border",
                    horizontal
                      ? "mt-4 h-px min-w-6 flex-1"
                      : "absolute top-10 bottom-2 left-4 w-px -translate-x-1/2"
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>
      {horizontal && current ? (
        <div data-slot="stepper-summary" className="grid gap-2 @2xl:hidden">
          <p id={summaryId} className="text-sm">
            <span className="text-muted-foreground">
              {fillWizardLabel(labels.stepOf, { current: currentIndex + 1, total: steps.length })}
            </span>
            <span aria-hidden className="text-muted-foreground">
              {" · "}
            </span>
            <span className={cn("font-medium", LABEL[current.state ?? "upcoming"])}>
              {current.label}
            </span>
            {current.optional ? (
              <span className="text-muted-foreground"> {labels.optional}</span>
            ) : null}
          </p>
          <Progress aria-labelledby={summaryId} value={((currentIndex + 1) / steps.length) * 100} />
        </div>
      ) : null}
    </div>
  )
}

export { Stepper }
