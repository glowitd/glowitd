// PROTOTYPE (#97 step 1). Throwaway: never merged. The page a row link opens.

import { Button, DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm, PageHeader } from "@glowitd/ui"
import Link from "next/link"
import { notFound } from "next/navigation"

import { allDeployments } from "../../mock-api"

export default async function DeploymentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const row = allDeployments().find((r) => r.id === id)
  if (!row) notFound()
  return (
    <>
      <PageHeader
        eyebrow="Deployment"
        title={row.id}
        actions={
          <Button size="sm" variant="outline" asChild>
            <Link href="/demo/data-table/server">Back to the table</Link>
          </Button>
        }
      />
      <DescriptionList>
        {Object.entries(row).map(([k, v]) => (
          <DescriptionItem key={k}>
            <DescriptionTerm>{k}</DescriptionTerm>
            <DescriptionDetails>{typeof v === "object" ? JSON.stringify(v) : String(v)}</DescriptionDetails>
          </DescriptionItem>
        ))}
      </DescriptionList>
    </>
  )
}
