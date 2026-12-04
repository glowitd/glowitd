import Link from "next/link"
import { BookIcon, LayoutTemplateIcon, NewspaperIcon, ShapesIcon, TagIcon } from "lucide-react"
import { Button, DocCard, DocCards, InstallCommand } from "@glowitd/ui"

import { baseOptions } from "@/app/layout.config"
import { SiteLayout } from "@/components/site-layout"
import { pageMetadata } from "@/lib/metadata"
import { site } from "@/lib/site"

export const metadata = pageMetadata({
  title: `${site.name}: ${site.tagline}`,
  path: "/",
  absoluteTitle: true,
})

export default function HomePage() {
  return (
    <SiteLayout {...baseOptions}>
      <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8 px-6 py-24">
        <div className="flex flex-col gap-4">
          <p className="eyebrow text-brand">Open-source design system</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {site.tagline}
          </h1>
          <p className="text-fd-muted-foreground text-lg text-pretty">
            One stylesheet, one provider, one import path — and a semantic token layer that
            makes dark mode free. Built on Tailwind CSS and shadcn/ui for the Next.js App
            Router.
          </p>
        </div>

        <InstallCommand packages={site.package} />

        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/docs">Read the docs</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/demo">See the components</Link>
          </Button>
        </div>

        <DocCards columns={2}>
          <DocCard
            href="/docs"
            icon={<BookIcon />}
            title="Documentation"
            description="Setup, tokens, and every component."
          />
          <DocCard
            href="/demo"
            icon={<ShapesIcon />}
            title="Component demo"
            description="Every primitive on one page, in both themes."
          />
          <DocCard
            href="/demo/marketing"
            icon={<LayoutTemplateIcon />}
            title="Marketing blocks"
            description="A whole landing page, assembled from blocks."
          />
          <DocCard
            href="/demo/auth/sign-in"
            icon={<ShapesIcon />}
            title="Auth screens"
            description="Sign-in, sign-up, magic link and reset."
          />
          <DocCard
            href="/blog"
            icon={<NewspaperIcon />}
            title="Blog"
            description="Why the system works the way it does."
          />
          <DocCard
            href="/changelog"
            icon={<TagIcon />}
            title="Changelog"
            description="What shipped, and when."
          />
        </DocCards>

        <p className="text-fd-muted-foreground text-sm">
          MIT licensed.{" "}
          <a href={site.github} className="text-brand underline-offset-4 hover:underline">
            Source on GitHub
          </a>
          .
        </p>
      </main>
    </SiteLayout>
  )
}
