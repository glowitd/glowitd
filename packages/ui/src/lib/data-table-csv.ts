// CSV export for `DataTable`. No "use client": `toDataTableCsv` is pure, so
// an app's `onExport` can build the same file on the server, in a Server
// Action or a route handler. `downloadCsv` touches the DOM, so call it in the
// browser only.

import {
  DATA_TABLE_LABELS,
  NUMERIC_COLUMN_TYPES,
  columnType,
  formatCellValue,
  getCellValue,
  mergeDataTableLabels,
  type DataTableColumn,
  type DataTableLabelsInput,
  type DataTableSelection,
} from "./data-table-model"

/**
 * What a server-mode `DataTable` hands `onExport` beside its state: what to
 * export, and the file name it would use.
 */
export type DataTableExportOptions<Row> = {
  /**
   * The ids of the columns showing, in display order, less any with
   * `exportable: false`, then any hidden column with `exportable: true`.
   * Pass them to `toDataTableCsv` as `columnIds`.
   */
  columns: string[]
  /**
   * Set for "Export N selected" after "Select all N matching": every row
   * that matches `filters` and `q`, except the ids in `except`. Absent for
   * "Export all rows", which means every row that matches the state.
   */
  selection?: Extract<DataTableSelection<Row>, { all: true }>
  /** The table's `exportFilename`, or its default: see `exportFilename`. */
  filename: string
}

/** The byte-order mark that tells Excel a CSV file is UTF-8. */
const BOM = "﻿"

/**
 * Characters that make a spreadsheet read a cell as a formula when they come
 * first (OWASP, "CSV Injection"): `=`, `+`, `-`, `@`, tab and carriage return.
 */
const FORMULA_START = /^[=+\-@\t\r]/

/**
 * One cell, escaped. A cell that a spreadsheet would run as a formula gets a
 * leading `'` and is quoted, as OWASP recommends; a cell holding a comma, a
 * quote or a line break is quoted, with its quotes doubled (RFC 4180).
 * `number` is for text `Intl.NumberFormat` wrote from a finite number, which
 * cannot hold a formula: "-12" stays a negative number rather than "'-12".
 */
function escapeCell(text: string, number = false): string {
  const guarded = !number && FORMULA_START.test(text)
  const safe = guarded ? `'${text}` : text
  return guarded || /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

/** What `toDataTableCsv` takes besides the rows and columns. */
export type DataTableCsvOptions = {
  /**
   * The columns to write, by id, in this order: what a table shows, as
   * `onExport` hands it over. An id that is not a column is skipped. Default:
   * every column in `columns` order. A column with `exportable: false` is
   * left out either way.
   */
  columnIds?: string[]
  /** A BCP 47 locale for numbers and dates, as the table's `locale`. Default `"en-US"`. */
  locale?: string
  /** The IANA zone for `date` and `datetime` values, as the table's `timeZone`. Default `"UTC"`. */
  timeZone?: string
  /** The table's `labels`: `boolean` columns write its `yes` and `no`. */
  labels?: DataTableLabelsInput
  /** Start with a UTF-8 byte-order mark, so Excel reads accented letters and symbols. Default `true`. */
  bom?: boolean
}

/**
 * Turns rows into CSV text, with a header line of column headers and a line
 * per row. Each value is written as the column's type formats its cells,
 * such as "$1,240.00" or "Dec 5, 2026", or as the column's `exportValue`
 * returns it. Lines end in CRLF and the text starts with a byte-order mark,
 * so Excel opens it as UTF-8. Cells a spreadsheet would run as a formula are
 * escaped against CSV injection.
 *
 * `DataTable` calls it for a client-mode export. In server mode, build the
 * same file where the rows are: here in a Server Action that an `onExport`
 * calls, with `deploymentsTable` from `defineDataTable` and `findDeployments`
 * standing for the app's own query.
 *
 * ```ts
 * "use server"
 * import { toDataTableCsv, type DataTableState } from "@glowitd/ui"
 * import { deploymentsTable } from "@/lib/deployments-table"
 *
 * export async function exportDeployments(state: DataTableState, columnIds: string[]) {
 *   const rows = await findDeployments({ ...state, page: 1, pageSize: 10_000 })
 *   return toDataTableCsv(rows, deploymentsTable.columns, { columnIds })
 * }
 * ```
 */
export function toDataTableCsv<Row>(
  rows: readonly Row[],
  columns: readonly DataTableColumn<Row>[],
  { columnIds, locale = "en-US", timeZone = "UTC", labels, bom = true }: DataTableCsvOptions = {}
): string {
  const byId = new Map(columns.map((column) => [column.id, column]))
  const picked = (columnIds ? columnIds.map((id) => byId.get(id)) : columns).filter(
    (column): column is DataTableColumn<Row> => column !== undefined && column.exportable !== false
  )
  const context = { locale, timeZone, labels: labels ? mergeDataTableLabels(labels) : DATA_TABLE_LABELS }
  const lines = [picked.map((column) => escapeCell(column.header)).join(",")]
  for (const row of rows) {
    const cells = picked.map((column) => {
      const value = getCellValue(column, row)
      if (column.exportValue) return escapeCell(column.exportValue({ row, value }))
      const number = NUMERIC_COLUMN_TYPES.has(columnType(column)) && Number.isFinite(Number(value))
      return escapeCell(formatCellValue(column, value, context), number)
    })
    lines.push(cells.join(","))
  }
  return (bom ? BOM : "") + lines.join("\r\n") + "\r\n"
}

/**
 * Downloads CSV text as a file, from the browser: the text goes into a
 * `Blob`, and a temporary `<a download>` link to it is clicked. Call it from
 * an event handler, such as an `onExport` that fetched the CSV from the
 * server. Here `exportDeployments` stands for the app's own Server Action:
 *
 * ```tsx
 * <DataTable
 *   mode="server"
 *   exportable
 *   onExport={async (state, { columns, filename }) => {
 *     downloadCsv(await exportDeployments(state, columns), filename)
 *   }}
 *   …
 * />
 * ```
 *
 * The text is saved as it is: `toDataTableCsv` has already added the
 * byte-order mark.
 */
export function downloadCsv(csv: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.hidden = true
  // Firefox follows a click only on a link in the document.
  document.body.append(link)
  link.click()
  link.remove()
  // Revoking at once can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * A file name from the table's name and the day: "Deployments" on 5 December
 * 2026 gives `deployments-2026-12-05.csv`.
 */
export function csvFilename(name: string | undefined, day: string): string {
  const slug = (name ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  return `${slug || "export"}-${day}.csv`
}
