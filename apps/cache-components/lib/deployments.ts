// A stand-in for the data layer the AGENTS.md sample leaves to the app.
import type { DataTableState } from "@glowitd/ui"
import type { Deployment } from "./deployments-table"

const ALL: Deployment[] = [
  { id: "d1", name: "web", branch: "main", status: "ready", size: 12, created: "2026-12-01T10:00:00Z" },
  { id: "d2", name: "api", branch: "fix", status: "failed", size: 8, created: "2026-12-02T10:00:00Z" },
]

export async function findDeployments(state: DataTableState) {
  void state
  return { rows: ALL, total: ALL.length }
}
