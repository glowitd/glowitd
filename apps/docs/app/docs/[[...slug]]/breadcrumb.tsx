import { Fragment } from "react"
import Link from "next/link"
import type * as PageTree from "fumadocs-core/page-tree"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@glowitd/ui"

import { source } from "@/lib/source"

/**
 * Docs › section › page.
 *
 * The sidebar groups are separators in `meta.json`, not folders, so Fumadocs'
 * own breadcrumb (which walks folders) has nothing to show. The section here is
 * the last separator above the page in the tree.
 */
export function DocsBreadcrumb({ url, title }: { url: string; title: string }) {
  const section = findSection(source.pageTree.children, url)

  return (
    <Breadcrumb className="mb-2">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/docs">Docs</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {section ? (
          <Fragment>
            <BreadcrumbSeparator />
            <BreadcrumbItem>{section}</BreadcrumbItem>
          </Fragment>
        ) : null}
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{title}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function findSection(nodes: PageTree.Node[], url: string) {
  let section: React.ReactNode = null
  for (const node of nodes) {
    if (node.type === "separator") section = node.name
    else if (node.type === "page" && node.url === url) return section
  }
  return null
}
