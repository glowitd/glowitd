// lib/deployments-table.ts: no "use client", so the page and the table both import it
import { defineDataTable } from "@glowitd/ui"

export type Deployment = {
  id: string
  name: string
  branch: string
  status: "ready" | "building" | "failed"
  size: number
  created: string
}

export const deploymentsTable = defineDataTable<Deployment>({
  columns: [
    { id: "name", header: "Deployment", searchable: true },
    { id: "branch", header: "Branch", searchable: true },
    {
      id: "status",
      header: "Status",
      type: "status",
      options: [
        { value: "ready", label: "Ready", variant: "success" },
        { value: "building", label: "Building", variant: "info" },
        { value: "failed", label: "Failed", variant: "destructive" },
      ],
    },
    { id: "size", header: "Size (MB)", type: "number" },
    { id: "created", header: "Created", type: "datetime" },
  ],
  defaults: { sort: [{ column: "created", direction: "desc" }] },
})
