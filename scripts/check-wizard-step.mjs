// Unit checks for the wizard's step resolution in packages/ui/src/lib/wizard-model.ts:
// `parseWizardStep` keeps a reachable step, never lets a URL skip ahead in a
// linear wizard, and lands a missing or unknown step on the resume point.
//
//   node scripts/check-wizard-step.mjs   # fails the process on any wrong answer
//
// Imports the TypeScript source directly, so it needs Node's type stripping
// (Node 22.18+ / 23.6+). The module imports nothing, so it needs no resolve hook.

import { deepStrictEqual } from "node:assert/strict"

const { parseWizardStep, isWizardStepReachable, resumeWizardStep, fillWizardLabel, WIZARD_LABELS } =
  await import("../packages/ui/src/lib/wizard-model.ts")

let passed = 0
const failures = []

function check(name, actual, expected) {
  try {
    deepStrictEqual(actual, expected)
    passed++
  } catch {
    failures.push(`${name}\n      expected ${JSON.stringify(expected)}\n      got      ${JSON.stringify(actual)}`)
  }
}

const steps = [{ id: "profile" }, { id: "team" }, { id: "invite" }, { id: "done" }]
const all = steps.map((step) => step.id)
const url = (query) => new URLSearchParams(query)

check("no step, nothing complete", parseWizardStep(url(""), steps), "profile")
check("no step resumes", parseWizardStep(url(""), steps, { completed: ["profile", "team"] }), "invite")
check("unknown step resumes", parseWizardStep(url("step=nope"), steps, { completed: ["profile"] }), "team")
check("first step", parseWizardStep(url("step=profile"), steps), "profile")
check("skip ahead is refused", parseWizardStep(url("step=done"), steps), "profile")
check(
  "skip ahead lands on the resume point",
  parseWizardStep(url("step=done"), steps, { completed: ["profile"] }),
  "team"
)
check("the resume point is reachable", parseWizardStep(url("step=team"), steps, { completed: ["profile"] }), "team")
check(
  "a complete step is reachable",
  parseWizardStep(url("step=profile"), steps, { completed: ["profile", "team"] }),
  "profile"
)
check("all complete resumes on the last", parseWizardStep(url(""), steps, { completed: all }), "done")
check("non-linear reaches any step", parseWizardStep(url("step=done"), steps, { linear: false }), "done")
check(
  "non-linear unknown resumes",
  parseWizardStep(url("step=x"), steps, { linear: false, completed: ["profile"] }),
  "team"
)
check("record searchParams", parseWizardStep({ step: "team" }, steps, { completed: ["profile"] }), "team")
check(
  "repeated key takes the first",
  parseWizardStep({ step: ["team", "done"] }, steps, { completed: ["profile"] }),
  "team"
)
check(
  "own param",
  parseWizardStep(url("step=done&setup=team"), steps, { param: "setup", completed: ["profile"] }),
  "team"
)
check("other keys ignored", parseWizardStep({ tab: "x" }, steps), "profile")
check("past the resume point is unreachable", isWizardStepReachable(steps, "invite", { completed: ["profile"] }), false)
check("unknown is unreachable", isWizardStepReachable(steps, "nope", { linear: false }), false)
check("resume", resumeWizardStep(steps, ["team"]), "profile")
check("label", fillWizardLabel(WIZARD_LABELS.stepOf, { current: 2, total: 5 }), "Step 2 of 5")
check("a label typo shows", fillWizardLabel("Step {curent}", { current: 2 }), "Step {curent}")

let threw = false
try {
  parseWizardStep(url(""), [])
} catch {
  threw = true
}
check("no steps throws", threw, true)

if (failures.length) {
  console.error(`${failures.length} of ${passed + failures.length} wizard step checks failed:\n`)
  for (const failure of failures) console.error(`  - ${failure}\n`)
  process.exit(1)
}
console.log(`All ${passed} wizard step checks pass.`)
