import type { Meta, StoryObj } from "@storybook/react"

import { Button } from "../../src/components/button"
import { Input } from "../../src/components/input"
import { Label } from "../../src/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/select"
import { SettingsRow, SettingsSection } from "../../src/components/settings-section"
import { Switch } from "../../src/components/switch"

const meta: Meta = { title: "Components/Settings section", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/** Your own fields as the children, and the save button in `footer`. */
export const Default: Story = {
  render: () => (
    <div className="max-w-5xl">
      <SettingsSection
        title="General"
        description="How the project appears across the workspace."
        footer={<Button size="sm">Save</Button>}
      >
        <div className="grid gap-2">
          <Label htmlFor="story-project-name">Project name</Label>
          <Input id="story-project-name" defaultValue="checkout-service" />
        </div>
      </SettingsSection>
    </div>
  ),
}

/** A list of `SettingsRow`s: each label is a `<label for>` its control. */
export const WithRows: Story = {
  render: () => (
    <div className="max-w-5xl">
      <SettingsSection
        title="Deployments"
        description="What happens when you push to the repository."
      >
        <SettingsRow
          label="Preview deployments"
          description="Deploy every pull request to its own URL."
          htmlFor="story-previews"
        >
          <Switch
            id="story-previews"
            aria-describedby="story-previews-description"
            defaultChecked
          />
        </SettingsRow>
        <SettingsRow
          label="Auto-cancel superseded builds"
          description="Stop a build when a newer commit lands on the same branch."
          htmlFor="story-cancel"
        >
          <Switch id="story-cancel" aria-describedby="story-cancel-description" />
        </SettingsRow>
        <SettingsRow
          label="Production branch"
          description="Pushes to this branch deploy to production."
          htmlFor="story-branch"
        >
          <Select defaultValue="main">
            <SelectTrigger
              id="story-branch"
              aria-describedby="story-branch-description"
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
    </div>
  ),
}

/** `variant="danger"`: a destructive border and title, no destructive fill. */
export const Danger: Story = {
  render: () => (
    <div className="max-w-5xl">
      <SettingsSection
        variant="danger"
        title="Danger zone"
        description="These actions cannot be undone."
      >
        <SettingsRow
          label="Transfer ownership"
          description="Move this project to another workspace."
        >
          <Button variant="outline" size="sm">
            Transfer
          </Button>
        </SettingsRow>
        <SettingsRow
          label="Delete project"
          description="Remove the project, its deployments and its domains."
        >
          <Button variant="destructive" size="sm">
            Delete project
          </Button>
        </SettingsRow>
      </SettingsSection>
    </div>
  ),
}

/** Inside a tab whose own heading is an `h2`, the section title is an `h3`. */
export const InATab: Story = {
  render: () => (
    <div className="max-w-5xl space-y-6">
      <h2 className="text-lg font-semibold text-foreground">Notifications</h2>
      <SettingsSection as="h3" title="Email" description="Messages sent to sam@acme.dev.">
        <SettingsRow label="Failed deployments" htmlFor="story-email-failed">
          <Switch id="story-email-failed" defaultChecked />
        </SettingsRow>
        <SettingsRow label="Weekly summary" htmlFor="story-email-weekly">
          <Switch id="story-email-weekly" />
        </SettingsRow>
      </SettingsSection>
    </div>
  ),
}
