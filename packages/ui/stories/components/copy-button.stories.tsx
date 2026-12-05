import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"

import { CopyButton } from "../../src/components/copy-button"
import { Input } from "../../src/components/input"

const meta = {
  title: "Components/CopyButton",
  component: CopyButton,
  args: { value: "dpl_8f3k2m9q", label: "Copy deployment id" },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "outline", "ghost", "link", "destructive"],
    },
  },
} satisfies Meta<typeof CopyButton>
export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** The default: a ghost `icon-sm` button, named by `label`. */
export const IconOnly: Story = {
  render: () => (
    <div className="flex items-center gap-2 font-mono text-sm">
      dpl_8f3k2m9q
      <CopyButton value="dpl_8f3k2m9q" label="Copy deployment id" />
    </div>
  ),
}

/** With children the text stays and only the icon swaps. Size defaults to `sm`. */
export const WithText: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <CopyButton value="https://acme.dev/preview/482" variant="outline">
        Copy link
      </CopyButton>
      <CopyButton value="https://acme.dev/preview/482" variant="secondary">
        Copy link
      </CopyButton>
      <CopyButton value="https://acme.dev/preview/482">Copy link</CopyButton>
    </div>
  ),
}

/** Beside a read-only field, the usual home for an API key. */
export const BesideAField: Story = {
  render: () => (
    <div className="flex max-w-sm items-center gap-2">
      <Input readOnly value="sk_live_51Hc8…f9Q2" aria-label="API key" className="font-mono" />
      <CopyButton value="sk_live_51Hc8f9Q2" label="Copy API key" variant="outline" size="icon" />
    </div>
  ),
}

/**
 * The browser refuses the write: no check mark, and an error toast. The story
 * stubs `navigator.clipboard.writeText` to reject while it is mounted.
 */
export const CopyFails: Story = {
  render: function Render() {
    React.useEffect(() => {
      const clipboard = navigator.clipboard
      const original = clipboard.writeText.bind(clipboard)
      clipboard.writeText = () => Promise.reject(new DOMException("Denied", "NotAllowedError"))
      return () => {
        clipboard.writeText = original
      }
    }, [])
    return <CopyButton value="dpl_8f3k2m9q" label="Copy deployment id" variant="outline" />
  },
}
