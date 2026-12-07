"use server"

// PROTOTYPE (#97 step 1). Throwaway: never merged.

import type { DataTableSelection, DataTableState } from "@glowitd/ui"
import { revalidatePath } from "next/cache"

import type { Deployment } from "./columns"
import { cancelWhere, queryDeploymentsByCursor, sleep, stepsFor, updateDeploymentRow } from "./mock-api"

/**
 * A bulk action. With "Select all 1,240 matching", the selection carries the
 * query, not the ids, so the server runs the action on every matching row.
 * Rows are stripped first: a Server Action argument must be serialisable,
 * and the row objects add nothing the ids do not.
 */
export async function cancelDeployments(
  selection: { all: false; ids: string[] } | Extract<DataTableSelection<Deployment>, { all: true }>
) {
  await sleep(300)
  const n = selection.all ? cancelWhere(selection) : cancelWhere(selection.ids)
  revalidatePath("/demo/data-table", "layout")
  return n
}

/** An edit. Throws for a project name containing "fail", to show the revert. */
export async function updateDeployment(id: string, column: string, value: unknown) {
  await sleep(400)
  if (column === "project" && typeof value === "string" && value.includes("fail")) {
    throw new Error(`The server refused "${value}" as a project name.`)
  }
  updateDeploymentRow(id, column, value)
  revalidatePath("/demo/data-table", "layout")
}

export async function loadSteps(id: string) {
  return stepsFor(id)
}

export async function fetchPage(state: DataTableState) {
  return queryDeploymentsByCursor(state, { delay: 500 })
}
