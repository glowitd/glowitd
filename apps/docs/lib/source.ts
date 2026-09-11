import { loader } from "fumadocs-core/source"

import { blog, changelog, docs } from "@/.source/server"

/**
 * The three content trees. `docs` drives the sidebar and the search index;
 * blog and changelog are flat collections read directly by their pages.
 */
export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
})

export const blogSource = loader({
  baseUrl: "/blog",
  source: blog.toFumadocsSource(),
})

export const changelogSource = loader({
  baseUrl: "/changelog",
  source: changelog.toFumadocsSource(),
})
