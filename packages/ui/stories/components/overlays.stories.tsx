import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import { SettingsIcon } from "lucide-react"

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
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../src/components/dropdown-menu"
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
        <Button>Edit consignment</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit consignment</DialogTitle>
          <DialogDescription>Changes apply before the label is generated.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="ref">Reference</Label>
            <Input id="ref" defaultValue="GFS-104882" />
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
        <Button variant="destructive">Cancel booking</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
          <AlertDialogDescription>
            The carrier will be notified and the label voided. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep booking</AlertDialogCancel>
          <AlertDialogAction>Cancel booking</AlertDialogAction>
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
          <SheetDescription>Narrow the shipment list.</SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 px-4">
          <div className="grid gap-2">
            <Label htmlFor="carrier-filter">Carrier</Label>
            <Input id="carrier-filter" placeholder="Any" />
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
          <DropdownMenuLabel>Consignment</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>View label</DropdownMenuItem>
          <DropdownMenuItem>Re-send tracking email</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">Void label</DropdownMenuItem>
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
        <TooltipContent>Tracking refreshes every 15 minutes</TooltipContent>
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
        <CommandGroup heading="Shipments">
          <CommandItem>
            New booking <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem>Find by reference</CommandItem>
        </CommandGroup>
        <CommandGroup heading="Carriers">
          <CommandItem>DPD</CommandItem>
          <CommandItem>Evri</CommandItem>
          <CommandItem>Royal Mail</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
}
