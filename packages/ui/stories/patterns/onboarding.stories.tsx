import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { CircleCheckIcon } from "lucide-react"

import { resetMockUrl } from "../../.storybook/next-mocks/navigation"
import { AuthAside, AuthHeader, AuthLayout } from "../../src/auth/auth-layout"
import { Button } from "../../src/components/button"
import { Checkbox } from "../../src/components/checkbox"
import { Eyebrow } from "../../src/components/eyebrow"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "../../src/components/field"
import { Input } from "../../src/components/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "../../src/components/input-group"
import { Label } from "../../src/components/label"
import { RadioGroup, RadioGroupItem } from "../../src/components/radio-group"
import { Wizard, WizardFooter, WizardStep } from "../../src/components/wizard"
import { useWizardUrlState } from "../../src/hooks/use-wizard-url-state"
import type { WizardStepConfig } from "../../src/lib/wizard-model"
import { Wordmark } from "../auth/_fixtures"

const meta: Meta = { title: "Patterns/Onboarding", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const steps: WizardStepConfig[] = [
  { id: "profile", label: "Profile", description: "How your team will see you." },
  { id: "workspace", label: "Workspace", description: "Where your projects live. You can rename it later." },
  { id: "invite", label: "Invite", description: "Bring your team in now, or later.", optional: true },
  { id: "preferences", label: "Preferences", description: "What we email you about." },
]

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Stands in for a Server Action that saves one step and returns its errors. */
async function saveStep(step: string, data: FormData): Promise<{ error?: string; errors?: Record<string, string> }> {
  await wait(500)
  if (step === "profile" && String(data.get("name") ?? "").trim().length < 2) {
    return { error: "Check your name.", errors: { name: "Enter at least 2 characters." } }
  }
  if (step === "workspace") {
    const slug = String(data.get("slug") ?? "")
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return { error: "Check the workspace URL.", errors: { slug: "Lowercase letters, numbers and hyphens only." } }
    }
    if (slug === "acme") return { error: "That workspace URL is taken.", errors: { slug: "acme is taken." } }
  }
  return {}
}

function OnboardingWizard({ onDone }: { onDone: () => void }) {
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  return (
    <Wizard
      steps={steps}
      {...useWizardUrlState()}
      onNext={async (step, data) => {
        const result = await saveStep(step, data)
        setErrors(result.errors ?? {})
        if (result.error) throw new Error(result.error)
      }}
      onComplete={onDone}
    >
      <WizardStep id="profile">
        <Field>
          <FieldLabel>Your name</FieldLabel>
          <FieldControl>
            <Input name="name" autoComplete="name" defaultValue="Sam Rivera" />
          </FieldControl>
          <FieldError>{errors.name}</FieldError>
        </Field>
        <Field>
          <FieldLabel>Job title</FieldLabel>
          <FieldControl>
            <Input name="title" autoComplete="organization-title" placeholder="Staff engineer" />
          </FieldControl>
        </Field>
      </WizardStep>
      <WizardStep id="workspace">
        <Field>
          <FieldLabel>Workspace URL</FieldLabel>
          <InputGroup>
            <FieldControl>
              <InputGroupInput name="slug" defaultValue="acme" />
            </FieldControl>
            <InputGroupAddon align="end">.glow.app</InputGroupAddon>
          </InputGroup>
          <FieldDescription>Lowercase letters, numbers and hyphens.</FieldDescription>
          <FieldError>{errors.slug}</FieldError>
        </Field>
      </WizardStep>
      <WizardStep id="invite">
        <Field>
          <FieldLabel>Email addresses</FieldLabel>
          <FieldControl>
            <Input name="emails" placeholder="priya@acme.dev, lee@acme.dev" />
          </FieldControl>
          <FieldDescription>Separate addresses with commas.</FieldDescription>
        </Field>
      </WizardStep>
      <WizardStep id="preferences">
        <fieldset className="grid gap-3">
          <legend className="text-sm font-medium">Email me about</legend>
          <RadioGroup name="digest" defaultValue="weekly">
            {[
              ["daily", "A daily summary"],
              ["weekly", "A weekly summary"],
              ["none", "Nothing but failures"],
            ].map(([value, label]) => (
              <div key={value} className="flex items-center gap-2">
                <RadioGroupItem value={value!} id={`onboarding-${value}`} />
                <Label htmlFor={`onboarding-${value}`}>{label}</Label>
              </div>
            ))}
          </RadioGroup>
        </fieldset>
        <div className="flex items-center gap-2">
          <Checkbox id="onboarding-product" name="product" defaultChecked />
          <Label htmlFor="onboarding-product">Product news, once a month</Label>
        </div>
      </WizardStep>
      <WizardFooter />
    </Wizard>
  )
}

function OnboardingPage() {
  const [done, setDone] = React.useState(false)
  return (
    <AuthLayout
      variant="split"
      logo={<Wordmark />}
      aside={
        <AuthAside
          header={<Eyebrow>Acme platform</Eyebrow>}
          quote="Every team in the company was deploying within a week of signing up."
          author="Priya Shah"
          role="Head of Platform, Northwind"
        />
      }
    >
      {done ? (
        <div className="grid gap-4">
          <CircleCheckIcon aria-hidden className="text-success size-8" />
          <AuthHeader title="You're all set" description="Your workspace is ready." />
          <Button onClick={() => setDone(false)}>Open the dashboard</Button>
        </div>
      ) : (
        <>
          <AuthHeader title="Set up your workspace" description="Four steps, about a minute." />
          <OnboardingWizard onDone={() => setDone(true)} />
        </>
      )}
    </AuthLayout>
  )
}

/**
 * The screen after sign-up: a four-step `Wizard` in `AuthLayout`, with the
 * step in the URL. Each step posts its fields to a stand-in Server Action;
 * "acme" is taken, so the workspace step refuses it until you change it.
 * "Invite" is optional. `AuthHeader` is the page's `h1`, and each step's
 * heading an `h2` under it.
 */
export const Onboarding: Story = {
  loaders: [
    async () => {
      resetMockUrl("/onboarding")
      return {}
    },
  ],
  render: () => <OnboardingPage />,
}
