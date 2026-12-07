"use client"

// PROTOTYPE (#97 step 1). Throwaway: never merged.

import { DataTable, useDataTableUrlState } from "@glowitd/ui"

import { updateDeployment } from "../actions"
import { PAGE_SIZES, URL_OPTIONS, columns, type Deployment } from "../columns"

export function EditingTable({ rows, rowCount }: { rows: Deployment[]; rowCount: number }) {
  const url = useDataTableUrlState(URL_OPTIONS)
  return (
    <DataTable
      mode="server"
      aria-label="Deployments, editable"
      {...url}
      columns={columns}
      rows={rows}
      rowCount={rowCount}
      rowId="id"
      pageSizes={PAGE_SIZES}
      densities={["compact", "default", "comfortable"]}
      // Handlers throw; the table reverts the cell and shows the message.
      onCellEdit={(row, column, value) => updateDeployment(row.id, column, value)}
    />
  )
}
