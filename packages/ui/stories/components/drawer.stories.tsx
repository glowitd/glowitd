import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { MotionConfig } from "motion/react"
import { BellIcon, CheckCircle2Icon, RocketIcon } from "lucide-react"

import { Button } from "../../src/components/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../../src/components/drawer"
import { Input } from "../../src/components/input"
import { Label } from "../../src/components/label"
import { Textarea } from "../../src/components/textarea"

const meta: Meta = {
  title: "Components/Drawer",
  parameters: {
    layout: "fullscreen",
    viewport: {
      viewports: { phone390: { name: "Phone (390 px)", styles: { width: "390px", height: "844px" } } },
      defaultViewport: "phone390",
    },
  },
}
export default meta
type Story = StoryObj

/** Opens the story's drawer, so a snapshot shows it open. */
const openDrawer: Story["play"] = async ({ canvasElement }) => {
  canvasElement.querySelector<HTMLButtonElement>('[data-slot="drawer-trigger"]')?.click()
}

/** A title, a sentence and two actions. Swipe it down, press Escape or click outside to close it. */
export const Basic: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Share project</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Share project</DrawerTitle>
          <DrawerDescription>Anyone with the link can view the checkout service.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button>Copy link</Button>
          <DrawerClose asChild>
            <Button variant="outline">Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  play: openDrawer,
}

const DEPLOYS = Array.from({ length: 40 }, (_, index) => ({
  id: `dpl_${(4012 - index).toString(36)}`,
  branch: ["main", "feat/checkout", "fix/tax-rounding", "chore/deps"][index % 4],
  minutes: index * 7 + 2,
}))

/**
 * Forty rows: the drawer stops at 90% of the viewport and the list scrolls
 * inside it, with the header and footer in view. Scrolling the list never
 * drags the drawer; once the list is back at the top, a swipe down does.
 */
export const LongBody: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Recent deployments</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Recent deployments</DrawerTitle>
          <DrawerDescription>The last 40 deployments of the checkout service.</DrawerDescription>
        </DrawerHeader>
        <ul className="divide-border divide-y px-4">
          {DEPLOYS.map((deploy) => (
            <li key={deploy.id} className="flex items-center gap-3 py-3 text-sm">
              <CheckCircle2Icon className="text-success size-4 shrink-0" aria-hidden />
              <span className="font-mono">{deploy.id}</span>
              <span className="text-muted-foreground truncate">{deploy.branch}</span>
              <span className="text-muted-foreground ml-auto shrink-0">{deploy.minutes} min ago</span>
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="outline">Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  play: openDrawer,
}

/**
 * A form. A press on a field never starts a drag, so selecting text works.
 * The footer sits above the iPhone home indicator; check on a phone that it
 * stays above the on-screen keyboard too.
 */
export const Form: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>
          <RocketIcon aria-hidden /> New deployment
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault()
          }}
        >
          <DrawerHeader>
            <DrawerTitle>New deployment</DrawerTitle>
            <DrawerDescription>Deploys the branch to a preview URL.</DrawerDescription>
          </DrawerHeader>
          <div className="grid gap-4 px-4">
            <div className="grid gap-2">
              <Label htmlFor="drawer-branch">Branch</Label>
              <Input id="drawer-branch" defaultValue="feat/checkout" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="drawer-note">Note</Label>
              <Textarea id="drawer-note" placeholder="What changed" />
            </div>
          </div>
          <DrawerFooter>
            <Button type="submit">Deploy</Button>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  ),
  play: openDrawer,
}

/** `side="top"` slides down from the top edge, and a swipe up closes it. */
export const Top: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">
          <BellIcon aria-hidden /> Notifications
        </Button>
      </DrawerTrigger>
      <DrawerContent side="top" aria-describedby={undefined}>
        <DrawerHeader>
          <DrawerTitle>Notifications</DrawerTitle>
        </DrawerHeader>
        <ul className="grid gap-3 px-4 pb-4 text-sm">
          <li>Deployment dpl_33a is ready.</li>
          <li>Sam Rivera invited you to Acme.</li>
          <li>Your build minutes reset tomorrow.</li>
        </ul>
      </DrawerContent>
    </Drawer>
  ),
  play: openDrawer,
}

/**
 * With reduced motion the drawer fades in and out instead of sliding, and the
 * drag still works. This story forces it with `MotionConfig
 * reducedMotion="always"`; in an app, the operating system's
 * `prefers-reduced-motion: reduce` does the same.
 */
export const ReducedMotion: Story = {
  render: () => (
    <MotionConfig reducedMotion="always">
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="outline">Share project</Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Share project</DrawerTitle>
            <DrawerDescription>Opens with a fade, not a slide.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="outline">Done</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </MotionConfig>
  ),
  play: openDrawer,
}

/**
 * `showCloseButton={false}` hides the × until it has keyboard focus. It is
 * never removed, so a keyboard or screen reader user can always close the
 * drawer without the gesture.
 */
export const HiddenCloseButton: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Share project</Button>
      </DrawerTrigger>
      <DrawerContent showCloseButton={false}>
        <DrawerHeader>
          <DrawerTitle>Share project</DrawerTitle>
          <DrawerDescription>Press Tab to reveal the close button.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button>Copy link</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  play: openDrawer,
}

/** Controlled with `open` and `onOpenChange`, as with `Dialog`. */
export const Controlled: Story = {
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <div className="grid justify-items-start gap-3">
        <Button variant="outline" onClick={() => setOpen(true)}>
          Open from outside
        </Button>
        <p className="text-muted-foreground text-sm">The drawer is {open ? "open" : "closed"}.</p>
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent aria-describedby={undefined}>
            <DrawerHeader>
              <DrawerTitle>Controlled drawer</DrawerTitle>
            </DrawerHeader>
            <DrawerFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Close
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    )
  },
}
