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
} from "@glowitd/ui"
import {
  ArrowRightIcon,
  GaugeIcon,
  GlobeIcon,
  HistoryIcon,
  ScrollTextIcon,
  WalletIcon,
  ZapIcon,
} from "lucide-react"

import { FakeLogo, FakeShot, Wordmark } from "./fixtures"

export const metadata = {
  title: "Marketing blocks",
  description: "A complete landing page, assembled only from Glow's marketing blocks.",
}

/**
 * A complete landing page for **Acme**, a fictional deployment platform.
 *
 * Everything here is a `@glowitd/ui` block with content passed in — there is no
 * layout or styling code on this page at all. The product is imaginary; the
 * point is to show the blocks carrying real sentences rather than lorem ipsum.
 */
export default function MarketingDemoPage() {
  return (
    <>
      <SiteNav
        logo={<Wordmark />}
        links={[
          { label: "Product", href: "#product", active: true },
          { label: "Integrations", href: "#integrations" },
          { label: "Pricing", href: "#pricing" },
          { label: "Customers", href: "#customers" },
        ]}
        actions={
          <>
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild>
              <a href="/demo/auth/sign-in">Sign in</a>
            </Button>
            <Button size="sm" asChild>
              <a href="/demo/auth/sign-up">Start free</a>
            </Button>
          </>
        }
      />

      <main>
        <Hero
          tone="inverted"
          backdrop="both"
          size="lg"
          eyebrow="Acme platform"
          title={
            <>
              Ship on a Friday. <span className="text-brand">Roll back by lunch.</span>
            </>
          }
          description="Every branch gets a preview URL, every deployment stays addressable, and promoting to production ships the exact build you already reviewed."
          actions={
            <>
              <Button size="lg" asChild>
                <a href="/demo/auth/sign-up">
                  Start free <ArrowRightIcon />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="/docs/marketing">Read the docs</a>
              </Button>
            </>
          }
          footnote="No card required. Free for personal projects."
          media={
            <BrowserFrame url="app.acme.com/projects">
              <FakeShot />
            </BrowserFrame>
          }
        />

        <LogoCloud
          title="Trusted by teams at"
          layout="marquee"
          speed={35}
          logos={[
            "Globex",
            "Initech",
            "Umbrella",
            "Hooli",
            "Vandelay",
            "Soylent",
            "Stark",
            "Cyberdyne",
          ].map((name) => (
            <FakeLogo key={name} name={name} />
          ))}
        />

        <StatsBand
          tone="muted"
          divided
          metrics={[
            { value: "4s", label: "Median rollback", hint: "No rebuild required" },
            { value: "41s", label: "Median build", hint: "Across all frameworks" },
            { value: "99.99%", label: "Uptime", hint: "Trailing 12 months" },
          ]}
        />

        <div id="product">
          <FeatureGrid
            eyebrow="Why Acme"
            title="Deployment, without the ceremony"
            description="Everything a team needs to ship, and nothing it does not."
            variant="card"
            features={[
              {
                icon: <ZapIcon />,
                title: "Preview every branch",
                description:
                  "Every push gets its own URL, with the same runtime and the same data as production.",
              },
              {
                icon: <HistoryIcon />,
                title: "Roll back instantly",
                description:
                  "Every deployment stays addressable, so reverting is a pointer change rather than a rebuild.",
              },
              {
                icon: <GlobeIcon />,
                title: "Global by default",
                description: "Your app runs in every region without a config file or a second thought.",
              },
              {
                icon: <GaugeIcon />,
                title: "One command to start",
                description: "Point Acme at a repository and it works out the build for you.",
              },
              {
                icon: <ScrollTextIcon />,
                title: "Logs that make sense",
                description: "Structured, searchable, and retained long enough to matter.",
              },
              {
                icon: <WalletIcon />,
                title: "Costs you can predict",
                description: "Billed per seat, not per surprise.",
              },
            ]}
          />
        </div>

        <SplitSection
          tone="muted"
          eyebrow="Zero config"
          title="It works out your build for you"
          description="Connect a repository and Acme detects the framework, the build command and the output directory. Override any of it if you need to — most teams never do."
          actions={
            <Button variant="outline">
              See supported frameworks <ArrowRightIcon />
            </Button>
          }
          media={
            <BrowserFrame url="app.acme.com/settings/build">
              <FakeShot label="Build settings" />
            </BrowserFrame>
          }
        />

        <SplitSection
          mediaSide="start"
          eyebrow="Previews"
          title="Every branch, its own URL"
          description="Reviewers open a link and see the real thing. Design, product and engineering all look at the same build before it merges."
          media={
            <BrowserFrame url="feat-checkout.acme.app">
              <FakeShot label="Preview" />
            </BrowserFrame>
          }
        />

        <BentoGrid
          tone="muted"
          eyebrow="The platform"
          title="Everything in one place"
          align="center"
          items={[
            {
              span: "2x2",
              featured: true,
              eyebrow: "Previews",
              title: "A URL for every branch",
              description:
                "Every push builds and deploys to its own address, with the same runtime and the same data as production.",
              media: <FakeShot label="Previews" ratio="16/9" />,
            },
            {
              title: "Instant rollback",
              description: "Every deployment stays addressable. Reverting is a click.",
            },
            {
              title: "Global by default",
              description: "Runs in every region with no config file.",
            },
            {
              span: "2x1",
              title: "Logs worth reading",
              description:
                "Structured, searchable, and retained long enough to be useful during an incident.",
            },
          ]}
        />

        <ProcessSteps
          eyebrow="How it works"
          title="From repository to production in four steps"
          description="No YAML, no build server to babysit."
          steps={[
            {
              title: "Connect a repository",
              description:
                "Point Acme at GitHub, GitLab or Bitbucket. It detects the framework and infers the build.",
            },
            {
              title: "Push a branch",
              description:
                "Every push builds and deploys to its own preview URL, with the same runtime as production.",
            },
            {
              title: "Review it in the open",
              description:
                "Share the URL. Design, product and engineering all look at the same thing before it merges.",
            },
            {
              title: "Promote",
              description:
                "Merging promotes the build that was already reviewed. Nothing is rebuilt, so nothing changes.",
            },
          ]}
        />

        <div id="integrations">
          <IntegrationGrid
            tone="muted"
            eyebrow="Integrations"
            title="Works with what you already use"
            description="Connect a repository, wire up alerts, and leave the rest alone."
            variant="cards"
            columns={3}
            action={<Button variant="outline">See all integrations</Button>}
            integrations={[
              { name: "Acme CLI", logo: <FakeLogo name="CLI" />, description: "Deploy from a terminal." },
              { name: "Globex CI", logo: <FakeLogo name="GBX" />, description: "Build on your own runners." },
              { name: "Initech Alerts", logo: <FakeLogo name="INI" />, description: "Page the right person." },
              { name: "Umbrella SSO", logo: <FakeLogo name="UMB" />, description: "SAML and SCIM." },
              { name: "Hooli Metrics", logo: <FakeLogo name="HOO" />, description: "Ship spans and traces.", status: "Beta" },
              { name: "Vandelay Store", logo: <FakeLogo name="VAN" />, description: "Object storage.", status: "Coming soon" },
            ]}
          />
        </div>

        <Testimonial
          layout="featured"
          quotes={[
            {
              quote:
                "We went from a release checklist to a merge button. Nobody has asked to go back.",
              author: "Sam Rivera",
              role: "Staff engineer",
              company: "Globex",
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
                logo: <FakeLogo name="Globex" />,
                title: "From a release checklist to a merge button",
                description: "Deploys went from a Thursday ritual to something nobody schedules.",
                metrics: [
                  { value: "-68%", label: "Lead time" },
                  { value: "12×", label: "Deploy frequency" },
                ],
                tags: ["Platform", "DX"],
                media: <FakeShot label="Globex" ratio="16/9" />,
              },
              {
                logo: <FakeLogo name="Initech" />,
                title: "Review moved out of the pull request",
                description:
                  "Preview URLs put product and design in the loop before merge, not after.",
                metrics: [
                  { value: "40%", label: "Fewer reverts" },
                  { value: "2 days", label: "To adopt" },
                ],
                tags: ["Previews"],
                media: <FakeShot label="Initech" ratio="16/9" />,
              },
              {
                logo: <FakeLogo name="Umbrella" />,
                title: "Four seconds to roll back",
                description: "An incident that used to take an afternoon now takes a coffee.",
                metrics: [
                  { value: "4s", label: "Rollback" },
                  { value: "0", label: "Rebuilds" },
                ],
                tags: ["Reliability"],
                media: <FakeShot label="Umbrella" ratio="16/9" />,
              },
            ].map((story) => (
              <CaseStudyCard key={story.title} {...story} />
            ))}
          </ContentGrid>
        </div>

        <div id="pricing">
          <PricingTable
            eyebrow="Pricing"
            title="Priced per developer, not per deploy"
            description="Every plan includes unlimited deployments. You pay for seats and support."
            annualNote="Save 20%"
            footer="Prices exclude VAT. Annual plans are invoiced yearly."
            tiers={[
              {
                name: "Starter",
                description: "For a side project or a small team.",
                price: { monthly: "£0", annual: "£0" },
                unit: "/month",
                features: ["Unlimited deployments", "Preview URLs", "Community support"],
                action: (
                  <Button variant="outline" asChild>
                    <a href="/demo/auth/sign-up">Start free</a>
                  </Button>
                ),
              },
              {
                name: "Team",
                description: "For a team shipping every day.",
                price: { monthly: "£29", annual: "£24" },
                unit: "/user/month",
                annualNote: "billed £288 per user, yearly",
                featured: true,
                features: [
                  "Everything in Starter",
                  "Regional failover",
                  "SSO and audit logs",
                  "Priority support, 1 business day",
                ],
                action: (
                  <Button asChild>
                    <a href="/demo/auth/sign-up">Start a trial</a>
                  </Button>
                ),
              },
              {
                name: "Enterprise",
                description: "For regulated environments and bespoke SLAs.",
                price: "Custom",
                features: [
                  "Everything in Team",
                  "Dedicated engineer",
                  "Custom SLAs and DPAs",
                  "Self-hosted runners",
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
              title: "Why we stopped rebuilding on promote",
              excerpt:
                "The build you reviewed and the build you shipped were different artefacts. Now they are the same one.",
              date: "11 Sept 2026",
              readingTime: "4 min",
              author: { name: "Sam Rivera" },
              media: <FakeShot label="Builds" ratio="16/9" />,
            },
            {
              category: "Product",
              title: "Preview URLs are a review tool, not a preview",
              excerpt:
                "The URL was never the point. Getting three disciplines looking at one thing was.",
              date: "2 Sept 2026",
              readingTime: "6 min",
              author: { name: "Ava Chen" },
              media: <FakeShot label="Previews" ratio="16/9" />,
            },
            {
              category: "Platform",
              title: "What four seconds of rollback actually costs",
              excerpt: "Keeping every deployment addressable is not free. Here is the bill.",
              date: "20 Aug 2026",
              readingTime: "9 min",
              author: { name: "Jordan Blake" },
              media: <FakeShot label="Rollback" ratio="16/9" />,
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
              question: "Which frameworks are supported?",
              answer:
                "Anything with a build command and an output directory. Next.js, Astro, SvelteKit and Remix are detected automatically.",
            },
            {
              question: "What happens when a build fails?",
              answer:
                "The previous deployment keeps serving traffic. A failed build never replaces a working one.",
            },
            {
              question: "Can we bring our own CI?",
              answer:
                "Yes. Build on your own runners and push the artefact to Acme, or let Acme build it. Both are supported on every plan.",
            },
            {
              question: "How does rollback work?",
              answer:
                "Every deployment stays addressable, so promoting an older one is a pointer change rather than a rebuild.",
            },
          ]}
          footer={<Button variant="outline">Talk to an engineer</Button>}
        />

        <CtaSection
          layout="panel"
          backdrop="both"
          title="Start shipping on Fridays"
          description="Connect a repository and deploy in under a minute."
          actions={
            <>
              <Button size="lg" asChild>
                <a href="/demo/auth/sign-up">Start free</a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="/docs/marketing">Read the docs</a>
              </Button>
            </>
          }
          footnote="No card required."
        />
      </main>

      <SiteFooter
        logo={<Wordmark />}
        description="The deployment platform for teams that would rather be building."
        aside={<NewsletterForm className="mt-2 max-w-xs" note="One email a month." />}
        columns={[
          {
            title: "Product",
            links: [
              { label: "Overview", href: "#product" },
              { label: "Integrations", href: "#integrations" },
              { label: "Pricing", href: "#pricing" },
              { label: "Customers", href: "#customers" },
            ],
          },
          {
            title: "Account",
            links: [
              { label: "Sign in", href: "/demo/auth/sign-in" },
              { label: "Create an account", href: "/demo/auth/sign-up" },
            ],
          },
          {
            title: "Built with Glow",
            links: [
              { label: "Documentation", href: "/docs" },
              { label: "Component demo", href: "/demo" },
              { label: "Registry", href: "/r/index.json" },
            ],
          },
        ]}
        legal={<>A fictional product, built to demonstrate Glow&rsquo;s marketing blocks.</>}
      />
    </>
  )
}
