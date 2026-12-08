"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

export type UseWizardUrlStateOptions = {
  /** The search parameter that holds the step. Default `"step"`, as `parseWizardStep`. */
  param?: string
}

/** What `useWizardUrlState` returns: spread it onto a `Wizard`. */
export type WizardUrlState = {
  /** The step in the URL, with a change still loading laid over it. `undefined` when the URL has none. */
  step: string | undefined
  /** Writes a step into the URL. */
  onStepChange: (step: string, options?: { replace?: boolean }) => void
}

/**
 * Keeps a `Wizard`'s current step in the URL, as `?step=details`, so
 * refresh, Back, Forward and a shared link all keep the reader's place.
 * Spread the result onto the wizard:
 *
 * ```tsx
 * "use client"
 * import { Wizard, WizardFooter, WizardStep, useWizardUrlState } from "@glowitd/ui"
 * import { onboardingSteps } from "@/lib/onboarding-steps"
 *
 * export function Onboarding({ completed }: { completed: string[] }) {
 *   return (
 *     <Wizard steps={onboardingSteps} completed={completed} {...useWizardUrlState()}>
 *       <WizardStep id="profile">…</WizardStep>
 *       <WizardStep id="team">…</WizardStep>
 *       <WizardFooter />
 *     </Wizard>
 *   )
 * }
 * ```
 *
 * Each step change pushes a history entry, so the browser's Back steps back
 * through the wizard. The wizard resolves the URL's step as `parseWizardStep`
 * does on the server: a step the reader cannot reach yet, a missing step and
 * an unknown one land on the first step that is not complete, and the wizard
 * writes that step back with a replace. Keys of the URL that are not the
 * step's are kept.
 *
 * The change shows at once through `useOptimistic`, while the page re-renders
 * on the server with the new `searchParams`. It reads `useSearchParams`, so a
 * page that does not read `searchParams` itself needs a `<Suspense>` boundary
 * around the wizard, as Next.js requires of any component that calls it.
 */
export function useWizardUrlState({ param = "step" }: UseWizardUrlStateOptions = {}): WizardUrlState {
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const urlStep = new URLSearchParams(search).get(param) ?? undefined

  const [, startTransition] = React.useTransition()
  const [step, setStep] = React.useOptimistic(urlStep)

  const onStepChange = React.useCallback(
    (next: string, { replace = false }: { replace?: boolean } = {}) => {
      const params = new URLSearchParams(search)
      params.set(param, next)
      const href = `${pathname}?${params}`
      startTransition(() => {
        setStep(next)
        if (replace) router.replace(href, { scroll: false })
        else router.push(href, { scroll: false })
      })
    },
    [search, param, pathname, router, setStep]
  )

  return { step, onStepChange }
}
