// app/deployments/actions.ts
"use server"
import type { DataTableSelection } from "@glowitd/ui"
import type { Deployment } from "@/lib/deployments-table"

export async function redeploy(selection: DataTableSelection<Deployment>) {
  if (selection.all) {
    // "Select all N matching": every row matching selection.filters and
    // selection.q, except the ids in selection.except. Run it as one query.
  } else {
    // The ids ticked: selection.ids.
  }
}
