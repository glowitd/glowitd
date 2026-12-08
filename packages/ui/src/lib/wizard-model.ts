// The steps of a multi-step flow, which of them a reader can reach, and the
// strings `Stepper` and `Wizard` show. No "use client": a Server Component
// page calls `parseWizardStep` before anything renders, and `Wizard` resolves
// the step in the browser with the same function, so the two can never
// disagree about where a URL lands.

/* ----------------------------------------------------------------- steps */

/** How a `Stepper` shows a step. */
export type StepperStepState = "complete" | "current" | "upcoming" | "error"

/** One step in a `Stepper`. */
export type StepperStep = {
  /** Unique within the stepper. `onStepClick` receives it. */
  id: string
  label: string
  /** A line under the label. */
  description?: string
  /** Adds "(optional)" after the label. */
  optional?: boolean
  /** Default `"upcoming"`. */
  state?: StepperStepState
  /**
   * Whether the step is a button, when the stepper has `onStepClick`. Default:
   * `true` for `"complete"` and `"error"` steps, `false` for the current and
   * upcoming ones.
   */
  clickable?: boolean
}

/** One step of a `Wizard`: the `Stepper` step without a state, which the wizard works out. */
export type WizardStepConfig = Omit<StepperStep, "state" | "clickable">

/* ---------------------------------------------------------------- labels */

/** Every built-in string `Stepper` and `Wizard` show. Strings with a value in braces are templates. */
export type WizardLabels = {
  /** `{current}` and `{total}`. Read before each step's heading, and shown in the collapsed stepper. */
  stepOf: string
  back: string
  next: string
  skip: string
  finish: string
  /** After an optional step's label. */
  optional: string
  /** Read after a complete step's label, for a screen reader. */
  complete: string
  /** Read after a step in the `"error"` state, for a screen reader. */
  error: string
  /** The stepper list's accessible name. */
  steps: string
  /** Finish, in a wizard with `linear={false}`, while required steps are not complete. `{steps}`. */
  incomplete: string
  /** Shown when `onNext` or `onComplete` throws something with no message. */
  failed: string
}

/** Labels as a `labels` prop takes them: any of them. */
export type WizardLabelsInput = Partial<WizardLabels>

/**
 * The English defaults for every `Stepper` and `Wizard` string. Pass any of
 * them as `labels` to translate one, or spread your own over them once and
 * pass the result to every wizard:
 *
 * ```tsx
 * const labels: WizardLabelsInput = {
 *   stepOf: "Étape {current} sur {total}",
 *   back: "Retour",
 *   next: "Suivant",
 *   skip: "Passer",
 *   finish: "Terminer",
 *   optional: "(facultatif)",
 * }
 * <Wizard labels={labels} … />
 * ```
 */
export const WIZARD_LABELS: WizardLabels = {
  stepOf: "Step {current} of {total}",
  back: "Back",
  next: "Next",
  skip: "Skip",
  finish: "Finish",
  optional: "(optional)",
  complete: "(complete)",
  error: "(needs attention)",
  steps: "Steps",
  incomplete: "Complete these steps first: {steps}.",
  failed: "Something went wrong. Try again.",
}

export function mergeWizardLabels(labels?: WizardLabelsInput): WizardLabels {
  return labels ? { ...WIZARD_LABELS, ...labels } : WIZARD_LABELS
}

/** Fill a label template. A name with no value is left as it is, so a typo shows rather than vanishing. */
export function fillWizardLabel(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name]
    return value === undefined ? match : String(value)
  })
}

/* ------------------------------------------------------------ reachability */

/** What `parseWizardStep` and `Wizard` need to know about each step: its id. */
type StepRef<Id extends string> = { readonly id: Id }

/** How a requested step resolves. */
export type ResolveWizardStepOptions = {
  /** The ids of the steps the app has saved. Default none. */
  completed?: readonly string[]
  /**
   * `true` (the default): the reader can reach the completed steps and the
   * first step that is not complete, and no further. `false`: any step.
   */
  linear?: boolean
}

/**
 * The first step that is not complete: where a reader resumes, and the
 * furthest a linear wizard lets them go. The last step when every step is
 * complete. Throws when `steps` is empty, because a flow with no steps is a bug.
 */
export function resumeWizardStep<Id extends string>(
  steps: readonly StepRef<Id>[],
  completed: readonly string[] = []
): Id {
  const done = new Set(completed)
  const step = steps.find((item) => !done.has(item.id)) ?? steps[steps.length - 1]
  if (!step) throw new Error("A wizard needs at least one step.")
  return step.id
}

/** Can a reader go to `id`? In a linear wizard: a completed step, or the first that is not. */
export function isWizardStepReachable<Id extends string>(
  steps: readonly StepRef<Id>[],
  id: string,
  { completed = [], linear = true }: ResolveWizardStepOptions = {}
): boolean {
  if (!steps.some((step) => step.id === id)) return false
  if (!linear) return true
  return completed.includes(id) || id === resumeWizardStep(steps, completed)
}

/**
 * The step to show for a requested id. A step the reader can reach is shown
 * as it is. A missing or unknown id, or a step a linear wizard cannot reach
 * yet, resolves to the first step that is not complete.
 */
export function resolveWizardStep<Id extends string>(
  steps: readonly StepRef<Id>[],
  requested: string | null | undefined,
  options: ResolveWizardStepOptions = {}
): Id {
  if (requested != null && isWizardStepReachable(steps, requested, options)) return requested as Id
  return resumeWizardStep(steps, options.completed)
}

/* ------------------------------------------------------------------- URL */

/**
 * What a page receives as `searchParams` (once awaited), or a
 * `URLSearchParams`, as `useSearchParams()` returns.
 */
export type WizardSearchParams = URLSearchParams | Record<string, string | string[] | undefined>

/** What `parseWizardStep` takes, after the search parameters and the steps. */
export type ParseWizardStepOptions = ResolveWizardStepOptions & {
  /** The search parameter that holds the step. Default `"step"`, as `useWizardUrlState`. */
  param?: string
}

/**
 * Reads the current step from a page's `searchParams`. It has no
 * `"use client"`, so a Server Component page can call it to fetch what the
 * step needs, or to render the step's own content on the server.
 *
 * ```tsx
 * // app/onboarding/page.tsx
 * import { parseWizardStep, type WizardSearchParams } from "@glowitd/ui"
 * import { onboardingSteps } from "@/lib/onboarding-steps"
 * import { getDraft } from "@/lib/drafts"
 *
 * export default async function Page({ searchParams }: { searchParams: Promise<WizardSearchParams> }) {
 *   const draft = await getDraft()
 *   const step = parseWizardStep(await searchParams, onboardingSteps, { completed: draft.completed })
 *   // step: "profile" | "team" | "invite" | "done"
 * }
 * ```
 *
 * A URL cannot skip ahead. In a linear wizard (the default) a step that is
 * not complete, past the first such step, resolves to that first step, as
 * does a missing or unknown id. Pass the same `completed` and `linear` as to
 * the `Wizard`, so the server and the browser land on the same step. A
 * repeated parameter uses its first value. Throws when `steps` is empty.
 */
export function parseWizardStep<Id extends string>(
  searchParams: WizardSearchParams,
  steps: readonly StepRef<Id>[],
  { param = "step", ...options }: ParseWizardStepOptions = {}
): Id {
  const raw =
    searchParams instanceof URLSearchParams ? searchParams.get(param) : searchParams[param]
  const requested = Array.isArray(raw) ? raw[0] : raw
  return resolveWizardStep(steps, requested, options)
}
