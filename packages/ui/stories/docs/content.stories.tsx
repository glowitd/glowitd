import type { Meta, StoryObj } from "@storybook/react"

import { Button } from "../../src/components/button"
import { Changelog, Release, ReleaseSection } from "../../src/docs/changelog"
import { DocSearch, type SearchResult } from "../../src/docs/doc-search"
import { PostHeader, PostListItem } from "../../src/docs/blog"
import { Prose } from "../../src/docs/prose"

const meta: Meta = { title: "Docs/Content", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/**
 * `Prose` needs `@glowitd/ui/prose.css`, which registers the Tailwind Typography
 * plugin. Storybook's stylesheet imports `globals.css` only, so this story
 * shows the components that sit *inside* prose rather than prose itself.
 */

export const Blog: Story = {
  render: () => (
    <div className="mx-auto max-w-2xl">
      <PostHeader
        category="Engineering"
        title="Why we split primary from brand"
        description="Lime on white is 1.4:1. One token for both the surface and the ink would have shipped an inaccessible link colour."
        tags={["Tokens", "Accessibility"]}
        authors={[{ name: "Sam Rivera", role: "Engineering" }]}
        date={<time dateTime="2026-09-11">11 September 2026</time>}
        readingTime="4 min read"
      />
      <p className="text-muted-foreground mt-8 text-sm">
        The post body would follow here, wrapped in <code className="font-mono">Prose</code>.
      </p>
    </div>
  ),
}

export const BlogIndex: Story = {
  render: () => (
    <div className="mx-auto max-w-2xl">
      <div className="flex flex-col">
        {[
          {
            href: "#",
            category: "Engineering",
            title: "Why we split primary from brand",
            description: "Lime on white is 1.4:1.",
            date: "11 September 2026",
            readingTime: "4 min read",
            authors: [{ name: "Sam Rivera" }],
          },
          {
            href: "#",
            category: "Design systems",
            title: "A component library agents can actually use",
            description: "The constraint that mattered was removing choices.",
            date: "2 September 2026",
            readingTime: "6 min read",
            authors: [{ name: "Ava Chen" }],
          },
        ].map((post) => (
          <PostListItem key={post.title} {...post} />
        ))}
      </div>
    </div>
  ),
}

/**
 * Each version is an `h2` and each section an `h3`, so a screen reader can jump
 * from release to release. The page supplies the `h1`.
 */
export const ReleaseNotes: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-10 text-3xl font-semibold tracking-tight">Changelog</h1>
      <Changelog>
        <Release
          version="0.3.0"
          kind="minor"
          latest
          summary="The documentation layer — Fumadocs, Tailwind Typography and Shiki."
          date={<time dateTime="2026-09-11">11 September 2026</time>}
        >
          <ReleaseSection type="added">
            <ul className="text-muted-foreground list-disc space-y-1 text-sm">
              <li>Docs, blog and release-note components.</li>
              <li>A Fumadocs theme bridge and a themed prose stylesheet.</li>
            </ul>
          </ReleaseSection>
          <ReleaseSection type="changed">
            <ul className="text-muted-foreground list-disc space-y-1 text-sm">
              <li>Upgraded to zod 4 and @hookform/resolvers 5.</li>
            </ul>
          </ReleaseSection>
          <ReleaseSection type="removed">
            <ul className="text-muted-foreground list-disc space-y-1 text-sm">
              <li>
                <code className="font-mono">CodeBlock</code> from components/code — the docs one
                is a superset.
              </li>
            </ul>
          </ReleaseSection>
        </Release>

        <Release
          version="0.2.0"
          kind="minor"
          summary="Marketing blocks and auth screens."
          date={<time dateTime="2026-09-11">11 September 2026</time>}
        >
          <ReleaseSection type="security">
            <ul className="text-muted-foreground list-disc space-y-1 text-sm">
              <li>Auth error copy no longer reveals whether an account exists.</li>
            </ul>
          </ReleaseSection>
        </Release>
      </Changelog>
    </div>
  ),
}

/**
 * Releases under a page's own `h2` take `headingLevel={3}`; their sections
 * follow at `h4` without being told.
 */
export const ReleaseNotesNested: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl">
      <h2 className="mb-8 text-xl font-semibold tracking-tight">Recent releases</h2>
      <Changelog>
        <Release
          headingLevel={3}
          version="0.3.0"
          kind="minor"
          latest
          summary="The documentation layer — Fumadocs, Tailwind Typography and Shiki."
          date={<time dateTime="2026-09-11">11 September 2026</time>}
        >
          <ReleaseSection type="added">
            <ul className="text-muted-foreground list-disc space-y-1 text-sm">
              <li>Docs, blog and release-note components.</li>
            </ul>
          </ReleaseSection>
        </Release>
      </Changelog>
    </div>
  ),
}

const INDEX: SearchResult[] = [
  { id: "1", url: "#", type: "page", content: "Tokens" },
  { id: "2", url: "#", type: "heading", content: "primary is not brand", pageTitle: "Tokens" },
  { id: "3", url: "#", type: "text", content: "Lime on white is 1.4:1", pageTitle: "Tokens" },
  { id: "4", url: "#", type: "page", content: "Typography" },
  { id: "5", url: "#", type: "heading", content: "The display scale", pageTitle: "Typography" },
]

export const Search: Story = {
  render: () => (
    <div className="mx-auto flex max-w-md flex-col items-start gap-4 py-8">
      <p className="text-muted-foreground text-sm">
        Press ⌘K, or <kbd className="font-mono">/</kbd>. Try “brand” or “scale”.
      </p>
      {/* The button below is a second focusable control, to check the shortcut does not fire while typing. */}
      <DocSearch
        onSearch={async (query) => {
          await new Promise((resolve) => setTimeout(resolve, 350))
          const term = query.toLowerCase()
          return INDEX.filter((item) => item.content.toLowerCase().includes(term))
        }}
        onSelect={(result) => console.info("selected", result)}
      />
      <Button variant="ghost" size="sm">
        Another focusable control
      </Button>
    </div>
  ),
}

export const ProseNote: Story = {
  name: "Prose",
  render: () => (
    <div className="mx-auto max-w-2xl py-8">
      <Prose>
        <h2>Prose needs its stylesheet</h2>
        <p>
          This story renders the <code>Prose</code> wrapper, but Storybook only loads
          <code> globals.css</code>. Import <code>@glowitd/ui/prose.css</code> in an app — or
          <code> @glowitd/ui/fumadocs.css</code>, which brings the theme with it — and this
          becomes fully styled long-form content.
        </p>
        <p>
          The theme is expressed as Typography&rsquo;s own <code>--tw-prose-*</code> variables
          pointed at Glow tokens, so light and dark are one declaration and there is no{" "}
          <code>prose-invert</code>.
        </p>
      </Prose>
    </div>
  ),
}
