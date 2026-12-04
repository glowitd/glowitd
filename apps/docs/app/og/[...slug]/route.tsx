import { ImageResponse } from "next/og"
import { palette } from "@glowitd/ui"

import { site } from "@/lib/site"
import { blogSource, source } from "@/lib/source"

/**
 * Open Graph images, drawn at build time.
 *
 *   /og/site/image.png            the site-wide default
 *   /og/docs/<...slug>/image.png  one per docs page
 *   /og/blog/<slug>/image.png     one per blog post
 *
 * The trailing `image.png` gives each URL a file name crawlers recognise.
 * Colours come from `palette` (the hex mirror of the tokens) because
 * ImageResponse cannot read CSS variables. The card is always the dark theme:
 * it is the brand signature, and it has no light/dark context to follow.
 */
const size = { width: 1200, height: 630 }

type Card = { eyebrow: string; title: string; description?: string }

function findCard(slug: string[]): Card | undefined {
  const [kind, ...rest] = slug
  if (rest.at(-1) !== "image.png") return undefined
  const path = rest.slice(0, -1)

  if (kind === "site" && path.length === 0) {
    return { eyebrow: "Open-source design system", title: site.tagline, description: site.description }
  }
  if (kind === "docs") {
    const page = source.getPage(path)
    if (page) return { eyebrow: "Docs", title: page.data.title, description: page.data.description }
  }
  if (kind === "blog" && path.length === 1) {
    const page = blogSource.getPage(path)
    if (page) return { eyebrow: "Blog", title: page.data.title, description: page.data.description }
  }
  return undefined
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const card = findCard((await params).slug)
  if (!card) return new Response("Not found", { status: 404 })

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: palette.neutral[1000],
          color: palette.neutral[50],
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: palette.lime[300] }} />
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>glow</div>
          <div style={{ fontSize: 28, color: palette.neutral[400] }}>{`v${site.version}`}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: palette.lime[300],
            }}
          >
            {card.eyebrow}
          </div>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.1, letterSpacing: -2 }}>
            {card.title}
          </div>
          {card.description ? (
            <div
              style={{
                fontSize: 30,
                lineHeight: 1.4,
                color: palette.neutral[400],
                // Two lines at most; long descriptions are cut, not wrapped off the card.
                display: "block",
                lineClamp: 2,
              }}
            >
              {card.description}
            </div>
          ) : null}
        </div>
      </div>
    ),
    size
  )
}

export function generateStaticParams() {
  return [
    { slug: ["site", "image.png"] },
    ...source.getPages().map((page) => ({ slug: ["docs", ...page.slugs, "image.png"] })),
    ...blogSource.getPages().map((page) => ({ slug: ["blog", ...page.slugs, "image.png"] })),
  ]
}
