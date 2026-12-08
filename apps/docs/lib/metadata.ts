import type { Metadata } from "next"

import { site } from "@/lib/site"

/** The site-wide Open Graph image, drawn by `app/og/[...slug]/route.tsx`. */
export const defaultOgImage = "/og/site/image.png"

/**
 * The RSS feeds, advertised with `<link rel="alternate">` on every page.
 *
 * Restated by `pageMetadata` because Next merges metadata shallowly: a page
 * that sets `alternates.canonical` replaces the layout's `alternates` whole,
 * feeds included.
 */
export const feeds = {
  "application/rss+xml": [
    { url: "/blog/feed.xml", title: `${site.name} blog` },
    { url: "/changelog/feed.xml", title: `${site.name} releases` },
  ],
}

type PageMetadataOptions = {
  title: string
  description?: string
  /** Path from the site root, e.g. `/docs/install`. Becomes the canonical URL. */
  path: string
  /** Open Graph image path. Defaults to the site-wide image. */
  image?: string
  type?: "website" | "article"
  /** Use `title` as is, without the layout's "· Glow" template. */
  absoluteTitle?: boolean
  /** URL of the page's Markdown twin, advertised as `<link rel="alternate" type="text/markdown">`. */
  markdown?: string
}

/**
 * Title, description, canonical URL, Open Graph and Twitter tags for one page.
 *
 * `openGraph` and `twitter` are written out in full here rather than inherited,
 * because a page that sets either replaces the layout's object entirely.
 * Relative URLs resolve against `metadataBase` (`site.url`) in the root layout.
 */
export function pageMetadata({
  title,
  description = site.description,
  path,
  image = defaultOgImage,
  type = "website",
  absoluteTitle = false,
  markdown,
}: PageMetadataOptions): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
      types: markdown ? { ...feeds, "text/markdown": markdown } : feeds,
    },
    openGraph: {
      type,
      siteName: site.name,
      title,
      description,
      url: path,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  }
}
