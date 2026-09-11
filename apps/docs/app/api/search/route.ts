import { createFromSource } from "fumadocs-core/search/server"

import { source } from "@/lib/source"

/**
 * Search index for the docs. Fumadocs builds it from the same source tree that
 * drives the sidebar, so a new page is searchable the moment it exists.
 */
export const { GET } = createFromSource(source)
