import type { Meta, StoryObj } from "@storybook/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../src/components/alert-dialog"
import { Button } from "../../src/components/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../src/components/form"
import { Input } from "../../src/components/input"
import { PageHeader } from "../../src/components/page-header"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/select"
import { SettingsRow, SettingsSection } from "../../src/components/settings-section"
import { Switch } from "../../src/components/switch"

const meta: Meta = { title: "Patterns/Settings", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const schema = z.object({
  name: z.string().min(3, "At least 3 characters."),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only."),
})

type Values = z.infer<typeof schema>

/** A form in the section's body, submitted by the save button in `footer`. */
function GeneralSection() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "Checkout service", slug: "checkout-service" },
  })

  return (
    <SettingsSection
      title="General"
      description="How the project appears across the workspace."
      footer={
        // The footer sits outside the <form>, so the button names it with `form`.
        <Button type="submit" form="general-settings" size="sm">
          Save
        </Button>
      }
    >
      <Form {...form}>
        <form
          id="general-settings"
          onSubmit={form.handleSubmit(() => toast.success("Settings saved"))}
          className="space-y-4"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Slug</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormDescription>Used in the project's URLs.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </SettingsSection>
  )
}

function SettingsPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="checkout-service"
        title="Settings"
        description="Configure how this project builds and deploys."
      />
      <div className="space-y-6">
        <GeneralSection />

        <SettingsSection
          title="Deployments"
          description="What happens when you push to the repository."
        >
          <SettingsRow
            label="Preview deployments"
            description="Deploy every pull request to its own URL."
            htmlFor="previews"
          >
            <Switch id="previews" aria-describedby="previews-description" defaultChecked />
          </SettingsRow>
          <SettingsRow
            label="Auto-cancel superseded builds"
            description="Stop a build when a newer commit lands on the same branch."
            htmlFor="auto-cancel"
          >
            <Switch id="auto-cancel" aria-describedby="auto-cancel-description" />
          </SettingsRow>
          <SettingsRow
            label="Production branch"
            description="Pushes to this branch deploy to production."
            htmlFor="production-branch"
          >
            <Select defaultValue="main">
              <SelectTrigger
                id="production-branch"
                aria-describedby="production-branch-description"
                className="w-40"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="main">main</SelectItem>
                <SelectItem value="release">release</SelectItem>
              </SelectContent>
            </Select>
          </SettingsRow>
        </SettingsSection>

        <SettingsSection
          variant="danger"
          title="Danger zone"
          description="These actions cannot be undone."
        >
          <SettingsRow
            label="Delete project"
            description="Remove the project, its deployments and its domains."
          >
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  Delete project
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete checkout-service?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes the project, its 214 deployments and its domains. You cannot undo
                    it.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={() => toast.success("Project deleted")}
                  >
                    Delete project
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </SettingsRow>
        </SettingsSection>
      </div>
    </div>
  )
}

/**
 * A settings page: PageHeader, then a stack of SettingsSections. A form with
 * a save footer, a list of switches, and a danger section whose delete button
 * asks for confirmation. The frame matches `Patterns/Page`.
 */
export const ProjectSettings: Story = {
  render: () => <SettingsPage />,
}
