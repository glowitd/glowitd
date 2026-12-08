import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { CopyIcon, ExternalLinkIcon, RotateCcwIcon, SettingsIcon, Trash2Icon } from "lucide-react"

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
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "../../src/components/command"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "../../src/components/context-menu"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../src/components/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../../src/components/dropdown-menu"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../../src/components/hover-card"
import { Avatar, AvatarFallback } from "../../src/components/avatar"
import { Input } from "../../src/components/input"
import { Label } from "../../src/components/label"
import { Popover, PopoverContent, PopoverTrigger } from "../../src/components/popover"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../src/components/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../src/components/tooltip"

const meta: Meta = { title: "Components/Overlays", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

export const DialogExample: Story = {
  name: "Dialog",
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Edit project</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit project</DialogTitle>
          <DialogDescription>Changes apply to the next deployment.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="ref">Project name</Label>
            <Input id="ref" defaultValue="Checkout service" />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}

export const ConfirmDestructive: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Delete project</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>
            Every deployment and preview URL is removed immediately. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep project</AlertDialogCancel>
          <AlertDialogAction>Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
}

export const SheetExample: Story = {
  name: "Sheet",
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open filters</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the project list.</SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 px-4">
          <div className="grid gap-2">
            <Label htmlFor="region-filter">Region</Label>
            <Input id="region-filter" placeholder="Any" />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  ),
}

export const MenusAndPopovers: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            <SettingsIcon /> Actions
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Project</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>View logs</DropdownMenuItem>
          <DropdownMenuItem>Redeploy</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">Delete project</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">Quick edit</Button>
        </PopoverTrigger>
        <PopoverContent className="w-72">
          <div className="grid gap-2">
            <Label htmlFor="weight">Weight (kg)</Label>
            <Input id="weight" type="number" defaultValue={12} />
          </div>
        </PopoverContent>
      </Popover>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost">Hover me</Button>
        </TooltipTrigger>
        <TooltipContent>Logs refresh every 15 seconds</TooltipContent>
      </Tooltip>
    </div>
  ),
}

export const CommandPalette: Story = {
  render: () => (
    <Command className="border-border max-w-md rounded-lg border shadow-sm">
      <CommandInput placeholder="Search commands…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Projects">
          <CommandItem>
            New project <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem>Find a project</CommandItem>
        </CommandGroup>
        <CommandGroup heading="Regions">
          <CommandItem>London</CommandItem>
          <CommandItem>Frankfurt</CommandItem>
          <CommandItem>Virginia</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
}

export const HoverCardExample: Story = {
  name: "Hover card",
  render: () => (
    <p className="text-sm">
      Last deployed by{" "}
      <HoverCard>
        <HoverCardTrigger href="#sam" className="text-brand font-medium underline-offset-4 hover:underline">
          Sam Rivera
        </HoverCardTrigger>
        <HoverCardContent align="start">
          <div className="flex gap-3">
            <Avatar>
              <AvatarFallback>SR</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <p className="text-sm font-medium">Sam Rivera</p>
              <p className="text-muted-foreground text-sm">
                Platform team. 312 deployments since March 2024.
              </p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>{" "}
      4 minutes ago.
    </p>
  ),
}

function ContextMenuDemo() {
  const [showHidden, setShowHidden] = React.useState(false)
  const [sort, setSort] = React.useState("updated")

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          tabIndex={0}
          data-testid="context-area"
          className="border-border text-muted-foreground focus-visible:ring-ring flex h-40 w-72 items-center justify-center rounded-md border border-dashed text-sm outline-none focus-visible:ring-2"
        >
          Right-click, or focus and press Shift+F10
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuLabel>marketing-site</ContextMenuLabel>
        <ContextMenuSeparator />
        <ContextMenuItem>
          <ExternalLinkIcon /> Open <ContextMenuShortcut>⌘O</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          <CopyIcon /> Copy URL <ContextMenuShortcut>⌘C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <RotateCcwIcon /> Roll back to
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-44">
            <ContextMenuItem>dpl_3f9a, 4 minutes ago</ContextMenuItem>
            <ContextMenuItem>dpl_8c21, 1 hour ago</ContextMenuItem>
            <ContextMenuItem disabled>dpl_1b07, failed</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked={showHidden} onCheckedChange={setShowHidden}>
          Show archived
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuLabel inset>Sort by</ContextMenuLabel>
        <ContextMenuRadioGroup value={sort} onValueChange={setSort}>
          <ContextMenuRadioItem value="updated">Last updated</ContextMenuRadioItem>
          <ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2Icon /> Delete project
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

export const ContextMenuExample: Story = {
  name: "Context menu",
  render: () => <ContextMenuDemo />,
}

/**
 * The same items in a `DropdownMenu` and a `ContextMenu`, both open, to show
 * they share their classes. The dropdown ignores outside clicks and focus here
 * only so both stay open at once.
 */
export const ContextMenuBesideDropdownMenu: Story = {
  name: "Context menu beside dropdown menu",
  render: () => {
    const keepOpen = (event: Event) => event.preventDefault()
    return (
      <div className="flex min-h-[28rem] flex-wrap items-start gap-6">
        <DropdownMenu defaultOpen modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <SettingsIcon /> Dropdown menu
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-56"
            onInteractOutside={keepOpen}
            onFocusOutside={keepOpen}
          >
            <DropdownMenuLabel>marketing-site</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <ExternalLinkIcon /> Open <DropdownMenuShortcut>⌘O</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CopyIcon /> Copy URL <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <RotateCcwIcon /> Roll back to
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-44">
                <DropdownMenuItem>dpl_3f9a, 4 minutes ago</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked>Show archived</DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel inset>Sort by</DropdownMenuLabel>
            <DropdownMenuRadioGroup value="updated">
              <DropdownMenuRadioItem value="updated">Last updated</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Trash2Icon /> Delete project
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="lg:ml-60">
          <ContextMenuDemo />
        </div>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    // Open the context menu at the top left of its area, as a right-click would.
    const area = canvasElement.querySelector<HTMLElement>('[data-testid="context-area"]')
    if (!area) return
    const { left, top } = area.getBoundingClientRect()
    area.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: left, clientY: top })
    )
  },
}
