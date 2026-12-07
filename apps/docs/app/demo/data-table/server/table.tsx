"use client"

// PROTOTYPE (#97 step 1). Throwaway: never merged.

import { Button, DataTable, toast, useDataTableUrlState } from "@glowitd/ui"
import { BanIcon, CopyIcon, ExternalLinkIcon, Trash2Icon } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

import { EXTRA_FIELDS, PAGE_SIZES, URL_OPTIONS, columns, type Deployment } from "../columns"
import { cancelDeployments, loadSteps } from "../actions"

export function DeploymentsTable({ rows, rowCount, error }: { rows: Deployment[]; rowCount: number; error?: string }) {
  const url = useDataTableUrlState(URL_OPTIONS)
  const router = useRouter()
  const pathname = usePathname()

  return (
    <DataTable
      mode="server"
      aria-label="Deployments"
      {...url}
      columns={columns}
      rows={rows}
      rowCount={rowCount}
      rowId="id"
      error={error}
      onRetry={() => router.replace(pathname)}
      selectable
      pageSizes={PAGE_SIZES}
      extraFilterFields={EXTRA_FIELDS}
      exportable
      onExport={(state, selection) =>
        toast.info("onExport called", { description: JSON.stringify({ state, selection: selection && { ...selection, rows: undefined } }).slice(0, 300) })
      }
      rowHref={(row) => `/demo/data-table/server/${row.id}`}
      onExpand={(row) => loadSteps(row.id)}
      canExpand={(row) => !row.id.includes("/")}
      rowActions={(row) => [
        { label: "Open", icon: <ExternalLinkIcon />, href: `/demo/data-table/server/${row.id}` },
        { label: "Copy id", icon: <CopyIcon />, onSelect: () => void navigator.clipboard.writeText(row.id).then(() => toast.success("Copied")) },
        "separator",
        { label: "Delete", icon: <Trash2Icon />, destructive: true, onSelect: () => toast.error(`Delete ${row.id}`) },
      ]}
      bulkActions={(selection, clear) => (
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            const n = await cancelDeployments(selection.all ? selection : { all: false, ids: selection.ids })
            toast.success(`Canceled ${n} deployments`)
            clear()
          }}
        >
          <BanIcon /> Cancel builds
        </Button>
      )}
    />
  )
}
