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

/** Semver descending, so the newest release is first. */
function compareVersions(a: string, b: string) {
  const parse = (v: string) => v.split(".").map((part) => Number.parseInt(part, 10) || 0)
  const [aMajor, aMinor, aPatch] = parse(a)
  const [bMajor, bMinor, bPatch] = parse(b)
  return bMajor - aMajor || bMinor - aMinor || bPatch - aPatch
}

/** Every release, newest first. Used by `/changelog` and its Markdown twin. */
export function getReleases() {
  return changelogSource
    .getPages()
    .sort((a, b) => compareVersions(a.data.version, b.data.version))
}

/** Blog posts, newest first. */
export function getPosts() {
  return blogSource.getPages().sort((a, b) => b.data.date.localeCompare(a.data.date))
}
