"use client"

// PROTOTYPE (#97 step 1). Throwaway: never merged.

import * as React from "react"
import { Button, DataTable, toast, useLocalStorageViews } from "@glowitd/ui"
import { ArchiveIcon, CopyIcon } from "lucide-react"

import { columns, type Deployment } from "../columns"

export function ClientTable({ rows: initial }: { rows: Deployment[] }) {
  const [rows, setRows] = React.useState(initial)
  const views = useLocalStorageViews("glow-prototype-deployments-views")
  return (
    <DataTable
      mode="client"
      aria-label="Deployments"
      columns={columns}
      rows={rows}
      rowId="id"
      pagination={false}
      selectable
      groupable
      reorderable
      resizable
      pinnable
      exportable
      densities={["compact", "default", "comfortable"]}
      {...views}
      onViewChange={(view) => console.log("onViewChange", view)}
      rowActions={(row) => [{ label: "Copy id", icon: <CopyIcon />, onSelect: () => void navigator.clipboard.writeText(row.id) }]}
      onRowClick={(row) => toast(`Clicked ${row.id}`)}
      bulkActions={(selection, clear) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            if (selection.all) return
            setRows((rs) => rs.filter((r) => !selection.ids.includes(r.id)))
            toast.success(`Archived ${selection.ids.length}`)
            clear()
          }}
        >
          <ArchiveIcon /> Archive
        </Button>
      )}
    />
  )
}
