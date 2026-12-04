import Link from "next/link"
import {
  BookIcon,
  BotIcon,
  KeyRoundIcon,
  LayersIcon,
  LayoutTemplateIcon,
  NewspaperIcon,
  ShapesIcon,
  SunMoonIcon,
  TagIcon,
} from "lucide-react"
import { HomeLayout } from "fumadocs-ui/layouts/home"
import {
  Badge,
  BrowserFrame,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  DocCard,
  DocCards,
  FeatureCard,
  type FeatureCardProps,
  Hero,
  InstallCommand,
  Section,
  SectionHeading,
  Stat,
} from "@glowitd/ui"

import { baseOptions } from "@/app/layout.config"
import { pageMetadata } from "@/lib/metadata"
import { site } from "@/lib/site"

export const metadata = pageMetadata({
  title: `${site.name}: ${site.tagline}`,
  path: "/",
  absoluteTitle: true,
})

const WHY: FeatureCardProps[] = [
  {
    icon: <LayersIcon />,
    title: "One import path",
    description:
      "One stylesheet, one provider, and every component, hook and helper from @glowitd/ui. Nothing to wire up per app.",
    action: <FeatureLink href="/docs/install">Install it</FeatureLink>,
  },
  {
    icon: <SunMoonIcon />,
    title: "Dark mode for free",
    description: (
      <>
        Semantic tokens re-point themselves between themes, and CI checks every pairing against
        WCAG AA. Your app never writes a <code className="font-mono">dark:</code> variant.
      </>
    ),
    action: <FeatureLink href="/docs/tokens">See the tokens</FeatureLink>,
  },
  {
    icon: <BotIcon />,
    title: "Built for coding agents",
    description:
      "The contract ships in the package as AGENTS.md, matched to the installed version, so an agent writes UI that is on-brand and correct in both themes.",
    action: <FeatureLink href="/docs/agents">Read the rules for agents</FeatureLink>,
  },
]

export default function HomePage() {
  return (
    <HomeLayout {...baseOptions}>
      {/* HomeLayout already renders the <main> landmark. */}
      <div className="flex flex-1 flex-col">
        <Hero
          layout="split"
          backdrop="grid"
          eyebrow="Open-source design system"
          title={site.tagline}
          description={
            <>
              One stylesheet, one provider, one import path — and a semantic token layer that
              makes dark mode free. Built on Tailwind CSS and shadcn/ui for the Next.js App
              Router, with a contract your coding agent follows too.
            </>
          }
          actions={
            <>
              <Button asChild size="lg">
                <Link href="/docs/install">Get started</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/demo">See the components</Link>
              </Button>
            </>
          }
          footnote={
            <div className="flex flex-col gap-3">
              <InstallCommand packages={site.package} />
              <p>
                That&rsquo;s step one.{" "}
                <Link
                  href="/docs/install"
                  className="text-brand font-medium underline-offset-4 hover:underline"
                >
                  Then four more steps
                </Link>
                , or read the{" "}
                <Link href="/docs" className="text-brand underline-offset-4 hover:underline">
                  introduction
                </Link>
                .
              </p>
            </div>
          }
          media={<ProductPreview />}
        />

        {/* FeatureGrid's parts, laid out by hand: FeatureGrid has no width prop, and its
            rail would not line up with the Hero's wide one. */}
        <Section tone="muted" width="wide">
          <SectionHeading
            eyebrow="Why Glow"
            title="Design decisions, made once"
            description="Apps built on Glow stop choosing colours, spacing and dark-mode fixes. The system has already chosen."
            className="mb-14"
          />
          <div className="grid gap-8 md:grid-cols-3">
            {WHY.map((feature, i) => (
              <FeatureCard key={i} variant="card" {...feature} />
            ))}
          </div>
        </Section>

        <Section width="wide">
          <SectionHeading eyebrow="Explore" title="Everything Glow ships" className="mb-10" />
          <DocCards columns={3}>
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
              icon={<KeyRoundIcon />}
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
          <p className="text-muted-foreground mt-10 text-sm">
            MIT licensed.{" "}
            <a href={site.github} className="text-brand underline-offset-4 hover:underline">
              Source on GitHub
            </a>
            .
          </p>
        </Section>
      </div>
    </HomeLayout>
  )
}

function FeatureLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-brand text-sm font-medium underline-offset-4 hover:underline">
      {children}
      <span aria-hidden> →</span>
    </Link>
  )
}

/**
 * Real Glow components, rendered live — not a screenshot — so the preview is
 * always the current release and follows the theme toggle.
 */
function ProductPreview() {
  return (
    <BrowserFrame url="your-app.example.com">
      <div className="bg-background p-4 sm:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Production</CardTitle>
            <CardDescription>Last deployed 4 minutes ago</CardDescription>
            <CardAction>
              <Badge variant="success">Healthy</Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Stat label="Requests" value="1.2M" trend={{ direction: "up", value: "+8.4%" }} />
            <Stat
              label="p95 latency"
              value="182 ms"
              trend={{ direction: "down", value: "−12 ms", inverted: true }}
            />
          </CardContent>
          <CardFooter className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-xs">
              Rendered live with <code className="font-mono">{site.package}</code>
            </p>
            <Button asChild size="sm">
              <Link href="/demo">Open the demo</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </BrowserFrame>
  )
}
