import type { MetadataRoute } from "next"

import { site } from "@/lib/site"
import { blogSource, changelogSource, source } from "@/lib/source"

/** The demo routes. They are not content collections, so they are listed here. */
const demos = [
  "/demo",
  "/demo/marketing",
  "/demo/auth/sign-in",
  "/demo/auth/sign-up",
  "/demo/auth/forgot-password",
  "/demo/auth/reset-password",
  "/demo/auth/check-email",
]

/** Every page on the site, from the same sources that render them. */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, site.url).toString()
  const latestRelease = changelogSource
    .getPages()
    .map((release) => release.data.date)
    .sort()
    .at(-1)

  return [
    { url: url("/"), changeFrequency: "monthly", priority: 1 },
    ...source.getPages().map((page) => ({
      url: url(page.url),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: url("/blog"), changeFrequency: "monthly", priority: 0.6 },
    ...blogSource.getPages().map((post) => ({
      url: url(post.url),
      lastModified: post.data.date,
      priority: 0.6,
    })),
    { url: url("/changelog"), lastModified: latestRelease, changeFrequency: "weekly", priority: 0.7 },
    ...demos.map((path) => ({ url: url(path), priority: 0.4 })),
  ]
}
