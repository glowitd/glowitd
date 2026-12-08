// app/deployments/deployments-table.tsx
"use client"
import { RotateCcwIcon } from "lucide-react"
import { Button, DataTable, toast, useDataTableUrlState } from "@glowitd/ui"
import { deploymentsTable, type Deployment } from "@/lib/deployments-table"
import { redeploy } from "./actions"

export function DeploymentsTable({ rows, rowCount }: { rows: Deployment[]; rowCount: number }) {
  const url = useDataTableUrlState(deploymentsTable)

  return (
    <DataTable
      mode="server"
      aria-label="Deployments"
      columns={deploymentsTable.columns}
      pageSizes={deploymentsTable.pageSizes}
      rows={rows}
      rowCount={rowCount}
      rowId="id"
      filterable
      selectable
      rowHref={(row) => `/deployments/${row.id}`}
      bulkActions={(selection, { clearSelection }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            await redeploy(selection)
            clearSelection()
            toast.success("Redeploying")
          }}
        >
          <RotateCcwIcon /> Redeploy
        </Button>
      )}
      {...url}
    />
  )
}
