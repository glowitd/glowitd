"use client"

// The toolbar's "Views" menu, with its save dialog, and its "Export" button
// or menu. Internal: not exported from the package. `DataTable` owns what
// they do; these only render and report.

import * as React from "react"
import { BookmarkIcon, DownloadIcon, Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react"

import type { DataTableLabels } from "../lib/data-table-model"
import { Button } from "./button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "./field"
import { Input } from "./input"

type Fill = (template: string, values: Record<string, string | number>) => string

/** The message of what a handler threw, or `fallback` when it has none. */
export function errorText(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

/* ------------------------------------------------------------------ views */

/**
 * The toolbar's views menu: each saved view, ticked when the table shows it,
 * then "Save view…" and a "Delete view" submenu. Saving opens a dialog that
 * asks for a name.
 */
export function ViewsMenu({
  views,
  activeId,
  onApply,
  onSave,
  onDelete,
  labels,
  fill,
}: {
  views: { id: string; name: string }[]
  /** The view the table shows now, if it matches one. */
  activeId?: string
  onApply: (id: string) => void
  /** Saves the current view under a name. May be async; throws to refuse. */
  onSave?: (name: string) => unknown
  onDelete?: (id: string) => void
  labels: DataTableLabels
  fill: Fill
}) {
  const trigger = React.useRef<HTMLButtonElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const [saving, setSaving] = React.useState(false)
  const [name, setName] = React.useState("")
  const [error, setError] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const opening = React.useRef(false)

  const trimmed = name.trim()
  const taken = trimmed !== "" && views.some((view) => view.name === trimmed)

  const openDialog = () => {
    opening.current = true
    setName(views.find((view) => view.id === activeId)?.name ?? "")
    setError("")
    setSaving(true)
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!onSave || pending) return
    if (!trimmed) {
      setError(labels.viewNameRequired)
      input.current?.focus()
      return
    }
    setPending(true)
    setError("")
    try {
      await onSave(trimmed)
      setSaving(false)
    } catch (thrown) {
      setError(fill(labels.saveViewFailed, { message: errorText(thrown, labels.saveViewFailedFallback) }))
      input.current?.focus()
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button ref={trigger} variant="outline" size="sm" data-slot="data-table-views">
            <BookmarkIcon aria-hidden /> {labels.views}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="max-w-72"
          onCloseAutoFocus={(event) => {
            // The save dialog takes focus; the menu must not take it back to its button.
            if (opening.current) {
              event.preventDefault()
              opening.current = false
            }
          }}
        >
          <DropdownMenuLabel>{labels.views}</DropdownMenuLabel>
          {views.length ? (
            // Radio items: the view the table shows now is the checked one. Choosing one applies it.
            <DropdownMenuRadioGroup value={activeId ?? ""}>
              {views.map((view) => (
                <DropdownMenuRadioItem key={view.id} value={view.id} onSelect={() => onApply(view.id)}>
                  <span className="truncate">{view.name}</span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          ) : (
            <DropdownMenuItem disabled>{labels.noViews}</DropdownMenuItem>
          )}
          {onSave || (onDelete && views.length) ? <DropdownMenuSeparator /> : null}
          {onSave ? (
            <DropdownMenuItem onSelect={openDialog}>
              <PlusIcon aria-hidden /> {labels.saveView}
            </DropdownMenuItem>
          ) : null}
          {onDelete && views.length ? (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Trash2Icon aria-hidden className="text-muted-foreground" /> {labels.deleteView}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="max-w-72">
                {views.map((view) => (
                  <DropdownMenuItem key={view.id} variant="destructive" onSelect={() => onDelete(view.id)}>
                    <span className="truncate">{view.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      {onSave ? (
        <Dialog open={saving} onOpenChange={(open) => !pending && setSaving(open)}>
          <DialogContent
            className="sm:max-w-md"
            onOpenAutoFocus={(event) => {
              event.preventDefault()
              input.current?.focus()
              input.current?.select()
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              trigger.current?.focus()
            }}
          >
            <form onSubmit={submit} className="grid gap-4" noValidate>
              <DialogHeader>
                <DialogTitle>{labels.saveViewTitle}</DialogTitle>
                <DialogDescription>{labels.saveViewDescription}</DialogDescription>
              </DialogHeader>
              <Field>
                <FieldLabel>{labels.viewName}</FieldLabel>
                <FieldControl>
                  <Input
                    ref={input}
                    value={name}
                    maxLength={80}
                    autoComplete="off"
                    onChange={(event) => {
                      setName(event.target.value)
                      setError("")
                    }}
                  />
                </FieldControl>
                {taken && !error ? (
                  <FieldDescription>{fill(labels.viewNameTaken, { name: trimmed })}</FieldDescription>
                ) : null}
                <FieldError>{error}</FieldError>
              </Field>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" disabled={pending}>
                    {labels.cancel}
                  </Button>
                </DialogClose>
                <Button type="submit" aria-disabled={pending || undefined}>
                  {pending ? <Loader2Icon aria-hidden className="animate-spin" /> : null}
                  {labels.save}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  )
}

/* ----------------------------------------------------------------- export */

/**
 * The toolbar's export control: a button that exports every matching row,
 * or, once rows can be selected, a menu with "Export all rows" and "Export N
 * selected".
 */
export function ExportMenu({
  selectable,
  selectedCount,
  pending,
  onExport,
  labels,
  fill,
}: {
  selectable: boolean
  selectedCount: number
  /** `onExport` has not settled yet. */
  pending: boolean
  onExport: (selected: boolean) => void
  labels: DataTableLabels
  fill: Fill
}) {
  const icon = pending ? <Loader2Icon aria-hidden className="animate-spin" /> : <DownloadIcon aria-hidden />
  if (!selectable) {
    return (
      <Button
        variant="outline"
        size="sm"
        data-slot="data-table-export"
        // `aria-disabled` rather than `disabled` while exporting, so focus stays on the button.
        aria-disabled={pending || undefined}
        onClick={() => !pending && onExport(false)}
      >
        {icon} {labels.export}
      </Button>
    )
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" data-slot="data-table-export" aria-disabled={pending || undefined}>
          {icon} {labels.export}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem disabled={pending} onSelect={() => onExport(false)}>
          {labels.exportAll}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={pending || selectedCount === 0} onSelect={() => onExport(true)}>
          {fill(labels.exportSelected, { count: selectedCount })}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
