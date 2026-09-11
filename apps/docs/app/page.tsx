import Link from "next/link"
import { BookIcon, NewspaperIcon, TagIcon } from "lucide-react"
import { HomeLayout } from "fumadocs-ui/layouts/home"
import { Button, DocCard, DocCards } from "@glow/ui"

import { baseOptions } from "@/app/layout.config"

export default function HomePage() {
  return (
    <HomeLayout {...baseOptions}>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8 px-6 py-24">
        <div className="flex flex-col gap-4">
          <p className="eyebrow text-brand">Design system</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            One system, every app
          </h1>
          <p className="text-fd-muted-foreground text-lg text-pretty">
            Glow is the shared design system for GFS Next.js apps: one stylesheet, one
            provider, one import path — and a token layer that makes dark mode free.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/docs">Read the docs</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/docs/agents">Rules for agents</Link>
          </Button>
        </div>

        <DocCards columns={3}>
          <DocCard
            href="/docs"
            icon={<BookIcon />}
            title="Documentation"
            description="Setup, tokens, and every component."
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
      </main>
    </HomeLayout>
  )
}
