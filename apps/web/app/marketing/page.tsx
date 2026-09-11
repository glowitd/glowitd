import {
  BentoGrid,
  BlogCard,
  BrowserFrame,
  Button,
  CaseStudyCard,
  ContentGrid,
  CtaSection,
  Faq,
  FeatureGrid,
  Hero,
  IntegrationGrid,
  LogoCloud,
  NewsletterForm,
  PricingTable,
  ProcessSteps,
  SiteFooter,
  SiteNav,
  SplitSection,
  StatsBand,
  Testimonial,
  ThemeToggle,
} from "@glow/ui"
import {
  ArrowRightIcon,
  GaugeIcon,
  LayersIcon,
  LockIcon,
  PaletteIcon,
  ScanIcon,
  ServerIcon,
} from "lucide-react"

import { FakeLogo, FakeShot, Wordmark } from "./fixtures"

/**
 * A complete marketing page, assembled only from @glow/ui blocks.
 * Nothing here styles anything — every band is a component with content.
 */
export default function MarketingPage() {
  return (
    <>
      <SiteNav
        logo={<Wordmark />}
        links={[
          { label: "Product", href: "#product", active: true },
          { label: "Carriers", href: "#carriers" },
          { label: "Pricing", href: "#pricing" },
          { label: "Customers", href: "#customers" },
        ]}
        actions={
          <>
            <ThemeToggle />
            <Button variant="ghost" size="sm">
              Sign in
            </Button>
            <Button size="sm">Book a demo</Button>
          </>
        }
      />

      <main>
        <Hero
          tone="inverted"
          backdrop="both"
          size="lg"
          eyebrow="Carrier proxy host"
          title={
            <>
              Three proxies. <span className="text-brand">One deployable.</span>
            </>
          }
          description="A shared framework, a shared test runner, and one place to reason over the whole estate — for the people who maintain it and the agents who work on it."
          actions={
            <>
              <Button size="lg">
                Book a review <ArrowRightIcon />
              </Button>
              <Button size="lg" variant="outline">
                Read the case study
              </Button>
            </>
          }
          footnote="Two days. One part-time developer. Three proxies."
          media={
            <BrowserFrame url="app.gfsdeliver.com/shipments">
              <FakeShot />
            </BrowserFrame>
          }
        />

        <LogoCloud
          title="Moving parcels for"
          layout="marquee"
          speed={35}
          logos={["DPD", "Evri", "Royal Mail", "Amazon", "UPS", "DHL", "Yodel", "FedEx"].map(
            (name) => (
              <FakeLogo key={name} name={name} />
            )
          )}
        />

        <StatsBand
          tone="muted"
          divided
          metrics={[
            { value: "3", label: "Proxies consolidated", hint: "In two working days" },
            { value: "1", label: "Test runner", hint: "Vitest, everywhere" },
            { value: "41s", label: "Build time", hint: "Down from 2m 51s" },
          ]}
        />

        <div id="product">
          <FeatureGrid
            eyebrow="Why it matters"
            title="A fragmented estate is expensive for people and impossible for agents"
            description="Every inconsistency a human learns to work around is context an agent has to be told."
            variant="card"
            features={[
              {
                icon: <LayersIcon />,
                title: "One import path",
                description:
                  "Every component comes from one package. Nothing to look up, nothing to guess at.",
              },
              {
                icon: <PaletteIcon />,
                title: "Tokens, not hex",
                description:
                  "Components carry no raw colours, so a theme change is one file and dark mode is free.",
              },
              {
                icon: <ScanIcon />,
                title: "Contrast enforced",
                description:
                  "Every token pairing is audited against WCAG AA in both themes on every build.",
              },
              {
                icon: <GaugeIcon />,
                title: "Server-first",
                description:
                  "Blocks are Server Components. Only the interactive pieces ship JavaScript.",
              },
              {
                icon: <ServerIcon />,
                title: "Generated registry",
                description:
                  "Pull any component into an app with the shadcn CLI. Generated from source, so it cannot drift.",
              },
              {
                icon: <LockIcon />,
                title: "One place to reason",
                description:
                  "A single repository an engineer — or an agent — can hold in their head.",
              },
            ]}
          />
        </div>

        <SplitSection
          tone="muted"
          eyebrow="Foundations"
          title="Change the palette in one file"
          description="Components carry no raw colours and no dark: variants, so re-theming the whole estate is a single edit, verified by an automated contrast audit."
          actions={
            <Button variant="outline">
              See the tokens <ArrowRightIcon />
            </Button>
          }
          media={
            <BrowserFrame url="glow/globals.css">
              <FakeShot label="Tokens" />
            </BrowserFrame>
          }
        />

        <SplitSection
          mediaSide="start"
          eyebrow="Storybook"
          title="Every state, both themes, side by side"
          description="The theme toolbar renders light and dark together, so a contrast regression is visible before it ships."
          media={
            <BrowserFrame url="localhost:6006">
              <FakeShot label="Storybook" />
            </BrowserFrame>
          }
        />

        <BentoGrid
          tone="muted"
          eyebrow="The system"
          title="Everything in one place"
          align="center"
          items={[
            {
              span: "2x2",
              featured: true,
              eyebrow: "Foundations",
              title: "A palette with one source of truth",
              description:
                "Semantic tokens re-point themselves between light and dark, so components need no dark: variants at all.",
              media: <FakeShot label="Palette" ratio="16/9" />,
            },
            {
              title: "One import path",
              description: 'import { Button } from "@glow/ui" — nothing else to remember.',
            },
            {
              title: "Contrast enforced",
              description: "Every pairing audited against WCAG AA on every build.",
            },
            {
              span: "2x1",
              title: "Generated registry",
              description:
                "Pull any component into an app with the shadcn CLI. Generated from source, so it cannot drift.",
            },
          ]}
        />

        <ProcessSteps
          eyebrow="How it works"
          title="Three proxies, two days"
          description="The consolidation runs in the open, one carrier at a time."
          steps={[
            {
              title: "Audit the estate",
              description:
                "Catalogue every proxy: test runner, linter, framework adoption, and the conventions each author left behind.",
            },
            {
              title: "Extract the shared framework",
              description:
                "Pull the common API host into one package, with a single test runner and a single lint config.",
            },
            {
              title: "Fold the proxies in",
              description:
                "Move each carrier across behind a flag, with traffic shifting carrier by carrier.",
            },
            { title: "Decommission", description: "Drain the legacy deployments and delete them." },
          ]}
        />

        <div id="carriers">
          <IntegrationGrid
            tone="muted"
            eyebrow="Carriers"
            title="Every carrier, one contract"
            description="Book, track and label across the estate without learning four APIs."
            variant="cards"
            columns={3}
            action={<Button variant="outline">See all carriers</Button>}
            integrations={[
              { name: "DPD", logo: <FakeLogo name="DPD" />, description: "Next day and 48 hour.", href: "#" },
              { name: "Evri", logo: <FakeLogo name="Evri" />, description: "Economy and returns.", href: "#" },
              { name: "Royal Mail", logo: <FakeLogo name="RM" />, description: "Tracked 24 and 48.", href: "#" },
              { name: "Amazon", logo: <FakeLogo name="AMZN" />, description: "Shipping and Buy with Prime.", href: "#" },
              { name: "UPS", logo: <FakeLogo name="UPS" />, description: "International express.", status: "Beta" },
              { name: "DHL", logo: <FakeLogo name="DHL" />, description: "Cross-border.", status: "Coming soon" },
            ]}
          />
        </div>

        <Testimonial
          layout="featured"
          quotes={[
            {
              quote:
                "Three proxies, two days, one part-time developer. The consolidation paid for itself before the sprint ended.",
              author: "John Clarke",
              role: "Engineering",
              company: "GFS",
            },
          ]}
        />

        <div id="customers">
          <ContentGrid
            tone="muted"
            eyebrow="Customers"
            title="Proof, not promises"
            action={
              <Button variant="ghost">
                View all <ArrowRightIcon />
              </Button>
            }
          >
            {[
              {
                logo: <FakeLogo name="DPD" />,
                title: "Cutting booking latency by two thirds",
                description: "One shared host removed three round trips from every consignment.",
                metrics: [
                  { value: "-68%", label: "p95 latency" },
                  { value: "3", label: "Services removed" },
                ],
                tags: ["Carrier", "Platform"],
                href: "#",
                media: <FakeShot label="DPD" ratio="16/9" />,
              },
              {
                logo: <FakeLogo name="Evri" />,
                title: "One test runner across the estate",
                description: "Jest and Vitest both existed. Now only one does.",
                metrics: [
                  { value: "41s", label: "CI time" },
                  { value: "1", label: "Runner" },
                ],
                tags: ["Tooling"],
                href: "#",
                media: <FakeShot label="Evri" ratio="16/9" />,
              },
              {
                logo: <FakeLogo name="RM" />,
                title: "A front end an agent can navigate",
                description:
                  "Consistent conventions turned out to matter more to agents than to people.",
                metrics: [
                  { value: "2 days", label: "To ship" },
                  { value: "0", label: "Regressions" },
                ],
                tags: ["Agents", "DX"],
                href: "#",
                media: <FakeShot label="Royal Mail" ratio="16/9" />,
              },
            ].map((story) => (
              <CaseStudyCard key={story.title} {...story} />
            ))}
          </ContentGrid>
        </div>

        <div id="pricing">
          <PricingTable
            eyebrow="Pricing"
            title="Priced per developer, not per parcel"
            description="Every plan includes the whole component library. You pay for support and scale."
            annualNote="Save 20%"
            footer="Prices exclude VAT. Annual plans are invoiced yearly."
            tiers={[
              {
                name: "Starter",
                description: "For a single app and a small team.",
                price: { monthly: "£0", annual: "£0" },
                unit: "/month",
                features: ["The full component library", "Storybook", "Community support"],
                action: <Button variant="outline">Start free</Button>,
              },
              {
                name: "Team",
                description: "For an estate of apps with a shared design system.",
                price: { monthly: "£29", annual: "£24" },
                unit: "/user/month",
                annualNote: "billed £288 per user, yearly",
                featured: true,
                features: [
                  "Everything in Starter",
                  "Private component registry",
                  "SSO and audit logs",
                  "Priority support, 1 business day",
                ],
                action: <Button>Start a trial</Button>,
              },
              {
                name: "Enterprise",
                description: "For regulated estates and bespoke SLAs.",
                price: "Custom",
                features: [
                  "Everything in Team",
                  "Dedicated engineer",
                  "Custom SLAs and DPAs",
                  "On-premise registry",
                ],
                action: <Button variant="outline">Talk to sales</Button>,
              },
            ]}
          />
        </div>

        <ContentGrid tone="muted" eyebrow="Writing" title="From the team">
          {[
            {
              category: "Engineering",
              title: "Why we split primary from brand",
              excerpt:
                "Lime on white is 1.4:1. One token for both the surface and the ink would have shipped an inaccessible link colour.",
              date: "11 Sept 2026",
              readingTime: "4 min",
              author: { name: "John Clarke" },
              href: "#",
              media: <FakeShot label="Tokens" ratio="16/9" />,
            },
            {
              category: "Design systems",
              title: "A component library agents can actually use",
              excerpt:
                "Five rules, one import path, and a generated index. The constraint that mattered was removing choices.",
              date: "2 Sept 2026",
              readingTime: "6 min",
              author: { name: "A. Patel" },
              href: "#",
              media: <FakeShot label="Agents" ratio="16/9" />,
            },
            {
              category: "Platform",
              title: "Three proxies, two days",
              excerpt: "What consolidating the carrier estate actually took, hour by hour.",
              date: "20 Aug 2026",
              readingTime: "9 min",
              author: { name: "M. Okonkwo" },
              href: "#",
              media: <FakeShot label="Proxies" ratio="16/9" />,
            },
          ].map((post) => (
            <BlogCard key={post.title} {...post} />
          ))}
        </ContentGrid>

        <Faq
          layout="split"
          eyebrow="Support"
          title="Questions"
          items={[
            {
              question: "Does it work with the App Router?",
              answer:
                "Yes — that is the only target. Blocks are Server Components; only the interactive pieces ship JavaScript.",
            },
            {
              question: "Can we eject a component?",
              answer:
                "Yes. npx shadcn@latest add <origin>/r/button.json copies the source into your app, still wired to the Glow tokens.",
            },
            {
              question: "What about existing apps?",
              answer:
                "Install @glow/ui, import the stylesheet and wrap the layout in GlowProvider. Adopt components one screen at a time.",
            },
            {
              question: "How do we change the brand colour?",
              answer:
                "Edit the lime ramp in globals.css and run pnpm check:contrast. Nothing else needs to change.",
            },
          ]}
          footer={<Button variant="outline">Talk to an engineer</Button>}
        />

        <CtaSection
          layout="panel"
          backdrop="both"
          title="Consolidate your estate"
          description="Two days, one part-time developer, three proxies. Start with a review."
          actions={
            <>
              <Button size="lg">Book a review</Button>
              <Button size="lg" variant="outline">
                Read the deck
              </Button>
            </>
          }
          footnote="No commitment."
        />
      </main>

      <SiteFooter
        logo={<Wordmark />}
        description="Carrier integration, consolidated. One host, every carrier."
        aside={<NewsletterForm className="mt-2 max-w-xs" note="One email a month." />}
        columns={[
          {
            title: "Product",
            links: [
              { label: "Overview", href: "#product" },
              { label: "Carriers", href: "#carriers" },
              { label: "Pricing", href: "#pricing" },
            ],
          },
          {
            title: "Company",
            links: [
              { label: "About", href: "#" },
              { label: "Customers", href: "#customers" },
              { label: "Careers", href: "#" },
            ],
          },
          {
            title: "Developers",
            links: [
              { label: "Kitchen sink", href: "/" },
              { label: "Storybook", href: "http://localhost:6006", external: true },
              { label: "Registry", href: "/r/index.json" },
            ],
          },
        ]}
        legalLinks={
          <>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </>
        }
      />
    </>
  )
}
