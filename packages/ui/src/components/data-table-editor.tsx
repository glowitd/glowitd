"use client"

// The control that edits a `DataTable` cell. Internal: not exported from the
// package. The table owns the edit: it holds the draft, so Tab can save it,
// and it handles Escape and Tab. Each editor saves on its own commit gesture:
// Enter in a text or number box, choosing an option, or choosing a day.

import * as React from "react"

import { columnType, type DataTableColumn, type DataTableEditor } from "../lib/data-table-model"
import { cn } from "../lib/utils"
import { Combobox } from "./combobox"
import { DatePicker } from "./date-picker"
import { Input } from "./input"
import { NumberInput } from "./number-input"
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
      return (
        <NumberCellEditor
          column={column}
          draft={draft}
          setDraft={setDraft}
          commit={commit}
          label={label}
          height={height}
          locale={locale}
        />
      )
    case "text":
      return (
        <Input
          autoFocus
          // Enter in this box saves the edit.
          data-grid-editor
          aria-label={label}
          value={text}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => event.currentTarget.select()}
          className={cn("px-2 focus-visible:ring-inset md:text-sm", height)}
        />
      )
  }
}

/**
 * The `number` editor: a `NumberInput` formatted as the column is, with no
 * buttons, because a cell is narrow. ↑ and ↓ step the value, so they do not
 * move the grid's focus while it is open. Enter saves; Escape and Tab are
 * the table's.
 */
function NumberCellEditor<Row>({
  column,
  draft,
  setDraft,
  commit,
  label,
  height,
  locale,
}: {
  column: DataTableColumn<Row>
  draft: unknown
  setDraft: (draft: unknown) => void
  commit: (value?: unknown) => void
  label: string
  height: string
  locale: string
}) {
  // The value as of the last keystroke, ahead of the table's next render.
  const latest = React.useRef(draft)
  const type = columnType(column)
  return (
    <NumberInput
      autoFocus
      size="sm"
      buttons={false}
      aria-label={label}
      valueType={type === "currency" || type === "percent" ? type : "number"}
      currency={column.currency}
      format={column.format as Intl.NumberFormatOptions | undefined}
      locale={locale}
      value={typeof draft === "number" ? draft : null}
      onValueChange={(next) => {
        latest.current = next
        setDraft(next)
      }}
      onFocus={(event) => {
        // After the input swaps the formatted text for the plain number.
        const input = event.currentTarget
        requestAnimationFrame(() => input.select())
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.nativeEvent.isComposing) return
        // The input has settled the typed text by now, so save what it holds.
        event.preventDefault()
        commit(latest.current)
      }}
      // The ring is drawn inside, because the cell clips what spills over its edges.
      groupClassName={cn("has-[[data-slot=input-group-control]:focus-visible]:ring-inset", height)}
      className="px-2 text-right md:text-sm"
    />
  )
}
