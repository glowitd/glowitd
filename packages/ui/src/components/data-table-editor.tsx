"use client"

// The control that edits a `DataTable` cell. Internal: not exported from the
// package. The table owns the edit: it holds the draft, so Tab can save it,
// and it handles Escape and Tab. Each editor saves on its own commit gesture:
// Enter in a text or number box, choosing an option, or choosing a day.

import * as React from "react"

import type { DataTableColumn, DataTableEditor } from "../lib/data-table-model"
import { cn } from "../lib/utils"
import { Combobox } from "./combobox"
import { DatePicker } from "./date-picker"
import { Input } from "./input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"

export type CellEditorProps<Row> = {
  editor: Exclude<DataTableEditor<Row>, "checkbox">
  column: DataTableColumn<Row>
  row: Row
  /** The cell's value before the edit. */
  value: unknown
  draft: unknown
  setDraft: (draft: unknown) => void
  /** Saves `value` when one is passed, otherwise the draft. */
  commit: (value?: unknown) => void
  cancel: () => void
  /** The control's name, such as "Branch for web-storefront-001". */
  label: string
  compact: boolean
  locale: string
  timeZone: string
}

/** The editor for one cell. A popover editor (`select`, `combobox`, `date`) opens as it mounts. */
export function CellEditor<Row>({
  editor,
  column,
  row,
  value,
  draft,
  setDraft,
  commit,
  cancel,
  label,
  compact,
  locale,
  timeZone,
}: CellEditorProps<Row>) {
  if (typeof editor === "function") {
    return <>{editor({ row, value, draft, setDraft, commit: (next?: unknown) => commit(next), cancel, label })}</>
  }
  // 28 px in a 32 px compact row, 32 px otherwise. The ring is drawn inside,
  // because the cell clips what spills over its edges.
  const height = compact ? "h-7" : "h-8"
  const text = typeof draft === "string" ? draft : ""
  switch (editor) {
    case "select":
      return (
        <Select defaultOpen value={text} onValueChange={(next) => commit(next)}>
          <SelectTrigger
            size="sm"
            aria-label={label}
            autoFocus
            className={cn("w-full focus-visible:ring-inset", height)}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(column.options ?? []).map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )
    case "combobox":
      return (
        <Combobox
          defaultOpen
          size="sm"
          aria-label={label}
          options={(column.options ?? []).map((option) => ({ value: option.value, label: option.label }))}
          value={text}
          onValueChange={(next) => commit(next)}
          className={height}
        />
      )
    case "date":
      return (
        <DatePicker
          defaultOpen
          size="sm"
          aria-label={label}
          locale={locale}
          timeZone={timeZone}
          value={text}
          onValueChange={(next) => {
            if (next) commit(next)
          }}
          className={height}
        />
      )
    case "number":
    case "text":
      return (
        <Input
          autoFocus
          // Enter in this box saves the edit.
          data-grid-editor
          aria-label={label}
          type={editor === "number" ? "number" : "text"}
          // `any`, so a decimal is valid in every number column.
          step={editor === "number" ? "any" : undefined}
          value={text}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => event.currentTarget.select()}
          className={cn("px-2 focus-visible:ring-inset md:text-sm", height)}
        />
      )
  }
}
