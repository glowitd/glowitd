import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { resetMockUrl, useMockUrl, useRouter } from "../../.storybook/next-mocks/navigation"
import { Button } from "../../src/components/button"
import { Card, CardContent } from "../../src/components/card"
import { Checkbox } from "../../src/components/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../src/components/dialog"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "../../src/components/field"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../src/components/form"
import { Input } from "../../src/components/input"
import { Label } from "../../src/components/label"
import { RadioGroup, RadioGroupItem } from "../../src/components/radio-group"
import { Wizard, WizardFooter, WizardStep } from "../../src/components/wizard"
import { useWizardUrlState } from "../../src/hooks/use-wizard-url-state"
import type { WizardStepConfig } from "../../src/lib/wizard-model"

const meta: Meta = { title: "Components/Wizard", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const steps: WizardStepConfig[] = [
  { id: "profile", label: "Profile", description: "How your team will see you." },
  { id: "workspace", label: "Workspace", description: "Where your projects live." },
  { id: "invite", label: "Invite", description: "Bring your team in now, or later.", optional: true },
  { id: "review", label: "Review", description: "Check everything before you start." },
]

/** A card the width of a settings page, so the stepper shows every label from 42rem up. */
function Frame({ children }: { children: React.ReactNode }) {
  return (
    <Card className="max-w-3xl">
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function ProfileFields({ errors }: { errors?: Record<string, string> }) {
  return (
    <Field>
      <FieldLabel>Your name</FieldLabel>
      <FieldControl>
        <Input name="name" defaultValue="Sam Rivera" autoComplete="name" />
      </FieldControl>
      <FieldError>{errors?.name}</FieldError>
    </Field>
  )
}

function WorkspaceFields({ errors }: { errors?: Record<string, string> }) {
  return (
    <Field>
      <FieldLabel>Workspace URL</FieldLabel>
      <FieldControl>
        <Input name="slug" defaultValue="acme" />
      </FieldControl>
      <FieldDescription>Lowercase letters, numbers and hyphens.</FieldDescription>
      <FieldError>{errors?.slug}</FieldError>
    </Field>
  )
}

function InviteFields() {
  return (
    <Field>
      <FieldLabel>Email addresses</FieldLabel>
      <FieldControl>
        <Input name="emails" placeholder="priya@acme.dev, lee@acme.dev" />
      </FieldControl>
      <FieldDescription>Separate addresses with commas.</FieldDescription>
    </Field>
  )
}

function ReviewText() {
  return (
    <p className="text-muted-foreground text-sm">
      Press Finish to create the workspace. You can change any of this later in Settings.
    </p>
  )
}

/** The four steps' content, shared by the stories below. */
function OnboardingSteps({ errors }: { errors?: Record<string, string> }) {
  return (
    <>
      <WizardStep id="profile">
        <ProfileFields errors={errors} />
      </WizardStep>
      <WizardStep id="workspace">
        <WorkspaceFields errors={errors} />
      </WizardStep>
      <WizardStep id="invite">
        <InviteFields />
      </WizardStep>
      <WizardStep id="review">
        <ReviewText />
      </WizardStep>
    </>
  )
}

/**
 * In memory: no `step` prop, so the wizard keeps its own place. Each Next
 * waits 600 ms, as a save would: Next shows a spinner and Back is disabled.
 * Enter in a field presses Next. "Invite" is optional, so it has Skip.
 */
export const Default: Story = {
  render: () => (
    <Frame>
      <Wizard
        steps={steps}
        onNext={() => wait(600)}
        onComplete={async () => {
          await wait(600)
          toast.success("Workspace created")
        }}
      >
        <OnboardingSteps />
        <WizardFooter />
      </Wizard>
    </Frame>
  ),
}

/** The stepper in a column beside the step, from `md` up. */
export const Vertical: Story = {
  render: () => (
    <Frame>
      <Wizard steps={steps} orientation="vertical" onNext={() => wait(300)}>
        <OnboardingSteps />
        <WizardFooter />
      </Wizard>
    </Frame>
  ),
}

/**
 * The fake address bar: Back, Forward, a reload that remounts the wizard, and
 * a client-side link that tries to skip ahead.
 */
function AddressBar({ onReload }: { onReload: () => void }) {
  const { href, canGoBack, canGoForward } = useMockUrl()
  const router = useRouter()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" disabled={!canGoBack} onClick={router.back}>
        Browser back
      </Button>
      <Button size="sm" variant="outline" disabled={!canGoForward} onClick={router.forward}>
        Browser forward
      </Button>
      <Button size="sm" variant="outline" onClick={onReload}>
        Reload
      </Button>
      <Button size="sm" variant="outline" onClick={() => router.push("/onboarding?step=review")}>
        Follow a link to ?step=review
      </Button>
      <code
        data-testid="mock-url"
        className="bg-muted text-muted-foreground min-w-0 flex-1 rounded-md px-2 py-1 font-mono text-xs break-all"
      >
        {decodeURIComponent(href)}
      </code>
    </div>
  )
}

/** What the "server" has saved, so a reload keeps the reader's place. */
let savedSteps: string[] = []

function UrlWizard() {
  const url = useWizardUrlState()
  return (
    <Wizard
      steps={steps}
      completed={savedSteps}
      {...url}
      onNext={async (step) => {
        await wait(300)
        if (!savedSteps.includes(step)) savedSteps = [...savedSteps, step]
      }}
      onComplete={() => {
        toast.success("Workspace created")
      }}
    >
      <OnboardingSteps />
      <WizardFooter />
    </Wizard>
  )
}

function UrlStory() {
  const [mount, setMount] = React.useState(0)
  return (
    <Frame>
      <div className="grid gap-6">
        <AddressBar onReload={() => setMount((n) => n + 1)} />
        <UrlWizard key={mount} />
      </div>
    </Frame>
  )
}

/**
 * The step in the URL, through `useWizardUrlState`. Each step change pushes a
 * history entry, so "Browser back" steps back through the wizard. Each Next
 * saves the step to a fake server, which passes it back as `completed`, so
 * "Reload" remounts the wizard on the same step. "Follow a link" navigates to
 * a step not reached yet, and lands on the first step that is not complete.
 */
export const UrlState: Story = {
  loaders: [
    async () => {
      savedSteps = []
      resetMockUrl("/onboarding")
      return {}
    },
  ],
  render: () => <UrlStory />,
}

/**
 * The URL asks for `?step=review` while only "Profile" is saved. A linear
 * wizard cannot skip ahead, so it shows "Workspace", the first step that is
 * not complete, and replaces the URL with it.
 */
export const UrlSkipsAhead: Story = {
  loaders: [
    async () => {
      savedSteps = ["profile"]
      resetMockUrl("/onboarding?step=review")
      return {}
    },
  ],
  render: () => <UrlStory />,
}

/**
 * `onNext` throws when the workspace URL is taken, which "acme" is. The
 * wizard stays on the step, shows the message above the footer, and moves
 * focus to it.
 */
export const RefusedNext: Story = {
  render: function Render() {
    const [errors, setErrors] = React.useState<Record<string, string>>({})
    return (
      <Frame>
        <Wizard
          steps={steps}
          defaultStep="workspace"
          completed={["profile"]}
          onNext={async (step, data) => {
            await wait(400)
            if (step === "workspace" && data.get("slug") === "acme") {
              setErrors({ slug: "acme.glow.app is taken." })
              throw new Error("That workspace URL is taken. Choose another.")
            }
            setErrors({})
          }}
        >
          <OnboardingSteps errors={errors} />
          <WizardFooter />
        </Wizard>
      </Frame>
    )
  },
}

const optionalSteps: WizardStepConfig[] = [
  { id: "project", label: "Project" },
  { id: "domain", label: "Domain", optional: true },
  { id: "alerts", label: "Alerts", optional: true },
  { id: "deploy", label: "Deploy" },
]

/**
 * Two optional steps. Skip moves past one without running `onNext`; it does
 * not count as complete, but the stepper keeps it as a button to come back to.
 */
export const OptionalSteps: Story = {
  render: () => (
    <Frame>
      <Wizard steps={optionalSteps} onNext={() => wait(300)}>
        <WizardStep id="project">
          <Field>
            <FieldLabel>Project name</FieldLabel>
            <FieldControl>
              <Input name="project" defaultValue="checkout-service" />
            </FieldControl>
          </Field>
        </WizardStep>
        <WizardStep id="domain">
          <Field>
            <FieldLabel>Custom domain</FieldLabel>
            <FieldControl>
              <Input name="domain" placeholder="shop.example.com" />
            </FieldControl>
          </Field>
        </WizardStep>
        <WizardStep id="alerts">
          <div className="flex items-center gap-2">
            <Checkbox id="story-alerts" name="alerts" />
            <Label htmlFor="story-alerts">Email me when a deploy fails</Label>
          </div>
        </WizardStep>
        <WizardStep id="deploy">
          <p className="text-muted-foreground text-sm">Press Finish to deploy the project.</p>
        </WizardStep>
        <WizardFooter />
      </Wizard>
    </Frame>
  ),
}

/**
 * `linear={false}`: every step in the stepper is a button from the start.
 * Finish works once every required step is complete; before that it names the
 * steps left.
 */
export const NonLinear: Story = {
  render: () => (
    <Frame>
      <Wizard
        steps={steps}
        linear={false}
        onNext={() => wait(300)}
        onComplete={() => {
          toast.success("Workspace created")
        }}
      >
        <OnboardingSteps />
        <WizardFooter />
      </Wizard>
    </Frame>
  ),
}

/**
 * In a `Dialog`, the step lives in state rather than the URL: `step` and
 * `onStepChange`. The dialog's title is the `h2`, so each step's heading is
 * an `h3`, and the stepper collapses because the dialog is narrower than 42rem.
 */
export const InDialog: Story = {
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    const [step, setStep] = React.useState("profile")
    return (
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setStep("profile")
        }}
      >
        <DialogTrigger asChild>
          <Button>New workspace</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New workspace</DialogTitle>
            <DialogDescription>Four steps, about a minute.</DialogDescription>
          </DialogHeader>
          <Wizard
            steps={steps}
            step={step}
            onStepChange={setStep}
            onNext={() => wait(300)}
            onComplete={() => {
              setOpen(false)
              setStep("profile")
              toast.success("Workspace created")
            }}
          >
            <WizardStep id="profile" as="h3">
              <ProfileFields />
            </WizardStep>
            <WizardStep id="workspace" as="h3">
              <WorkspaceFields />
            </WizardStep>
            <WizardStep id="invite" as="h3">
              <InviteFields />
            </WizardStep>
            <WizardStep id="review" as="h3">
              <ReviewText />
            </WizardStep>
            <WizardFooter />
          </Wizard>
        </DialogContent>
      </Dialog>
    )
  },
}

/* --------------------------------------------- recipe 1: one form across steps */

const schema = z.object({
  name: z.string().min(2, "At least 2 characters."),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only."),
  role: z.string().min(1, "Choose a role."),
})
type Values = z.infer<typeof schema>

const FIELDS: Record<string, (keyof Values)[]> = {
  profile: ["name"],
  workspace: ["slug"],
  role: ["role"],
}

const formSteps: WizardStepConfig[] = [
  { id: "profile", label: "Profile" },
  { id: "workspace", label: "Workspace" },
  { id: "role", label: "Role" },
]

/**
 * One `useForm` holds every step's fields. `onNext` validates only the
 * current step's fields with `form.trigger` and throws when they fail;
 * Finish reads every value with `form.getValues()`. Leave a field empty and
 * press Next to see the field error and the alert.
 */
export const RecipeOneForm: Story = {
  name: "Recipe: one form across steps",
  render: function Render() {
    const form = useForm<Values>({
      resolver: zodResolver(schema),
      defaultValues: { name: "", slug: "", role: "" },
    })
    return (
      <Frame>
        <Form {...form}>
          <Wizard
            steps={formSteps}
            onNext={async (step) => {
              const valid = await form.trigger(FIELDS[step])
              if (!valid) throw new Error("Fix the highlighted field to continue.")
            }}
            onComplete={async () => {
              await wait(400)
              toast.success(`Saved ${JSON.stringify(form.getValues())}`)
            }}
          >
            <WizardStep id="profile">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your name</FormLabel>
                    <FormControl>
                      <Input autoComplete="name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </WizardStep>
            <WizardStep id="workspace">
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workspace URL</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </WizardStep>
            <WizardStep id="role">
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What do you do?</FormLabel>
                    <FormControl>
                      <RadioGroup value={field.value} onValueChange={field.onChange}>
                        {["Engineering", "Design", "Product"].map((role) => (
                          <div key={role} className="flex items-center gap-2">
                            <RadioGroupItem value={role} id={`story-role-${role}`} />
                            <Label htmlFor={`story-role-${role}`}>{role}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </WizardStep>
            <WizardFooter />
          </Wizard>
        </Form>
      </Frame>
    )
  },
}

/* ----------------------------------------- recipe 2: a Server Action per step */

type StepResult = { error?: string; errors?: Record<string, string> }

/** Stands in for a Server Action per step. Each returns errors rather than throwing. */
const actions: Record<string, (data: FormData) => Promise<StepResult>> = {
  async profile(data) {
    await wait(400)
    const name = String(data.get("name") ?? "").trim()
    return name.length < 2 ? { error: "Check your name.", errors: { name: "At least 2 characters." } } : {}
  },
  async workspace(data) {
    await wait(400)
    const slug = String(data.get("slug") ?? "")
    if (slug === "acme") return { error: "That workspace URL is taken.", errors: { slug: "acme is taken." } }
    return /^[a-z0-9-]+$/.test(slug) ? {} : { error: "Check the workspace URL.", errors: { slug: "Lowercase letters, numbers and hyphens only." } }
  },
  async invite() {
    await wait(400)
    return {}
  },
  async review() {
    await wait(400)
    return {}
  },
}

/**
 * Each step's fields post to that step's action. `onNext` awaits it, puts
 * its field errors on the `Field`s, and throws its message. "acme" is taken,
 * so change the workspace URL to pass that step.
 */
export const RecipeServerActionPerStep: Story = {
  name: "Recipe: a Server Action per step",
  render: function Render() {
    const [errors, setErrors] = React.useState<Record<string, string>>({})
    return (
      <Frame>
        <Wizard
          steps={steps}
          onNext={async (step, data) => {
            const result = await actions[step]!(data)
            setErrors(result.errors ?? {})
            if (result.error) throw new Error(result.error)
          }}
          onComplete={() => {
            toast.success("Workspace created")
          }}
        >
          <OnboardingSteps errors={errors} />
          <WizardFooter />
        </Wizard>
      </Frame>
    )
  },
}

/* ------------------------------------------------ recipe 3: a server-side draft */

type Draft = { completed: string[]; values: Record<string, string> }
let draft: Draft = { completed: [], values: {} }

/**
 * Each step saves to a draft "on the server". `completed` and the fields'
 * values come from the draft, so "Leave and come back" remounts the wizard
 * where the reader left off, with what they typed.
 */
export const RecipeServerDraft: Story = {
  name: "Recipe: a server-side draft",
  loaders: [
    async () => {
      draft = { completed: [], values: {} }
      return {}
    },
  ],
  render: function Render() {
    const [visit, setVisit] = React.useState(0)
    // What the page loaded: the draft when the reader arrived.
    const [loaded, setLoaded] = React.useState<Draft>(draft)
    const [saved, setSaved] = React.useState(draft.completed)
    return (
      <Frame>
        <div className="grid gap-6">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setLoaded(draft)
                setVisit((n) => n + 1)
              }}
            >
              Leave and come back
            </Button>
            <p className="text-muted-foreground text-xs">
              Saved: {saved.length ? saved.join(", ") : "nothing yet"}
            </p>
          </div>
          <Wizard
            key={visit}
            steps={steps}
            completed={loaded.completed}
            onNext={async (step, data) => {
              await wait(400)
              const values = Object.fromEntries([...data.entries()].map(([k, v]) => [k, String(v)]))
              draft = {
                completed: draft.completed.includes(step) ? draft.completed : [...draft.completed, step],
                values: { ...draft.values, ...values },
              }
              setSaved(draft.completed)
            }}
            onComplete={() => {
              toast.success("Workspace created")
            }}
          >
            <WizardStep id="profile">
              <Field>
                <FieldLabel>Your name</FieldLabel>
                <FieldControl>
                  <Input name="name" defaultValue={draft.values.name ?? ""} autoComplete="name" />
                </FieldControl>
              </Field>
            </WizardStep>
            <WizardStep id="workspace">
              <Field>
                <FieldLabel>Workspace URL</FieldLabel>
                <FieldControl>
                  <Input name="slug" defaultValue={draft.values.slug ?? ""} />
                </FieldControl>
              </Field>
            </WizardStep>
            <WizardStep id="invite">
              <Field>
                <FieldLabel>Email addresses</FieldLabel>
                <FieldControl>
                  <Input name="emails" defaultValue={draft.values.emails ?? ""} />
                </FieldControl>
              </Field>
            </WizardStep>
            <WizardStep id="review">
              <ReviewText />
            </WizardStep>
            <WizardFooter />
          </Wizard>
        </div>
      </Frame>
    )
  },
}
