import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Code,
  CodeBlock,
  EmptyState,
  Input,
  Kbd,
  Label,
  PageHeader,
  Progress,
  Separator,
  Skeleton,
  Slider,
  Stat,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  ThemeToggle,
} from "@glowitd/ui"
import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  DownloadIcon,
  InboxIcon,
  InfoIcon,
  PlusIcon,
  TriangleAlertIcon,
  XOctagonIcon,
} from "lucide-react"

import { registryItemUrl, site } from "@/lib/site"

import { ButtonShowcase } from "./button-showcase"

export const metadata: Metadata = {
  title: "Component demo",
  description: "Every Glow primitive on one page, in both themes.",
}

// One scenario throughout, matching the docs: a team deploying projects.
const DEPLOYMENTS = [
  { ref: "dpl_8f3k2a", project: "checkout-service", status: "Ready", tone: "success" },
  { ref: "dpl_8f3k2b", project: "marketing-site", status: "Building", tone: "info" },
  { ref: "dpl_8f3k2c", project: "billing-api", status: "Queued", tone: "warning" },
  { ref: "dpl_8f3k2d", project: "search-worker", status: "Failed", tone: "destructive" },
] as const

/**
 * One band of the demo. The title is a real `h2` with the eyebrow look, and
 * `docs` links to the page that explains what the band shows.
 */
function Section({
  id,
  title,
  docs,
  children,
}: {
  id: string
  title: string
  docs: { href: string; label: string }
  children: React.ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={`${id}-title`} className="eyebrow text-brand">
          {title}
        </h2>
        <Link
          href={docs.href}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex items-center gap-1 rounded-sm text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          {docs.label} <ArrowRightIcon className="size-3" aria-hidden />
        </Link>
      </div>
      {children}
    </section>
  )
}

export default function Home() {
  return (
    <div className="min-h-dvh">
      <header className="border-border bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="bg-primary size-3 rounded-sm" />
            <span className="font-mono text-sm font-semibold tracking-tight">glow</span>
            <Badge variant="muted" className="ml-1 font-mono">
              v{site.version}
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/docs">Documentation</Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-14 px-6 py-10">
        <PageHeader
          eyebrow="Design system"
          title="Glow"
          description="One stylesheet, one provider, one import path. Every colour below is a semantic token, so this page is identical in light and dark — flip the theme in the header."
          actions={
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href="/docs/install#alternative-copy-components-with-the-shadcn-cli">
                  <DownloadIcon /> Registry
                </Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/docs/install">
                  <PlusIcon /> Start a project
                </Link>
              </Button>
            </>
          }
        />

        <Section
          id="install"
          title="Install"
          docs={{ href: "/docs/install", label: "Installation guide" }}
        >
          <CodeBlock>{`pnpm add @glowitd/ui
pnpm add -D tailwindcss @tailwindcss/postcss

# postcss.config.mjs
export default { plugins: { "@tailwindcss/postcss": {} } }

# next.config.ts
export default { transpilePackages: ["@glowitd/ui"] }

# app/globals.css (styles.css already imports Tailwind)
@import "@glowitd/ui/styles.css";

# app/layout.tsx
import "./globals.css"
import { GlowProvider } from "@glowitd/ui"
// <GlowProvider>{children}</GlowProvider>`}</CodeBlock>
          <p className="text-muted-foreground text-sm">
            Or pull individual components into a project with the shadcn CLI:{" "}
            <Code>npx shadcn@latest add {registryItemUrl("button")}</Code>
          </p>
        </Section>

        <Section
          id="metrics"
          title="Stats"
          docs={{ href: "/docs/components", label: "Components" }}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Deployments today"
              value="1,284"
              trend={{ direction: "up", value: "+8.2%" }}
            />
            <Stat label="Building now" value="37" hint="Across four regions" />
            <Stat
              label="Failures"
              value="4"
              trend={{ direction: "down", value: "3 fewer", inverted: true }}
            />
          </div>
        </Section>

        <Section
          id="buttons"
          title="Buttons"
          docs={{ href: "/docs/components#compose-do-not-fork", label: "Variants and asChild" }}
        >
          <ButtonShowcase />
        </Section>

        <Section
          id="badges"
          title="Badges"
          docs={{ href: "/docs/components#status", label: "Status" }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="muted">Muted</Badge>
            <Badge variant="success">Ready</Badge>
            <Badge variant="warning">Queued</Badge>
            <Badge variant="info">Building</Badge>
            <Badge variant="destructive">Failed</Badge>
          </div>
        </Section>

        <Section
          id="alerts"
          title="Alerts"
          docs={{ href: "/docs/components#status", label: "Status" }}
        >
          <div className="grid gap-3">
            <Alert variant="info">
              <InfoIcon />
              <AlertTitle>Scheduled maintenance</AlertTitle>
              <AlertDescription>
                Builds pause between 02:00 and 02:30 on Sunday.
              </AlertDescription>
            </Alert>
            <Alert variant="success">
              <CheckCircle2Icon />
              <AlertTitle>Deployed</AlertTitle>
              <AlertDescription>checkout-service is live on production.</AlertDescription>
            </Alert>
            <Alert variant="warning">
              <TriangleAlertIcon />
              <AlertTitle>Rate limit close</AlertTitle>
              <AlertDescription>92% of this hour&rsquo;s build minutes are used.</AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <XOctagonIcon />
              <AlertTitle>Build failed</AlertTitle>
              <AlertDescription>
                search-worker: <Code>next build</Code> exited with code 1.
              </AlertDescription>
            </Alert>
          </div>
        </Section>

        <Section
          id="forms"
          title="Forms"
          docs={{ href: "/docs/components#forms", label: "Forms" }}
        >
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle>Create a project</CardTitle>
              <CardDescription>Fields inherit the token layer automatically.</CardDescription>
              <CardAction>
                <Badge variant="outline">Draft</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="name">Project name</Label>
                <Input id="name" placeholder="checkout-service" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="repo">Repository</Label>
                <Input
                  id="repo"
                  defaultValue="acme/checkout"
                  aria-invalid
                  aria-describedby="repo-error"
                />
                <p id="repo-error" className="text-destructive text-xs">
                  Enter the full repository URL.
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="env">Environment variables</Label>
                <Textarea id="env" rows={3} placeholder="DATABASE_URL=…" />
              </div>
              <div className="grid gap-2">
                <Label id="timeout-label">Build timeout (minutes)</Label>
                <Slider
                  defaultValue={[12]}
                  max={30}
                  step={1}
                  aria-labelledby="timeout-label"
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="previews" defaultChecked />
                <Label htmlFor="previews" className="font-normal">
                  Deploy a preview for every branch
                </Label>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="email" className="font-normal">
                  Email me when a deployment fails
                </Label>
                <Switch id="email" defaultChecked />
              </div>
            </CardContent>
          </Card>
        </Section>

        <Section
          id="data"
          title="Data"
          docs={{ href: "/docs/components/feedback#emptystate", label: "Empty states" }}
        >
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="issues">Issues</TabsTrigger>
            </TabsList>
            <TabsContent value="all">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Deployment</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {DEPLOYMENTS.map((row) => (
                    <TableRow key={row.ref}>
                      <TableCell className="font-mono text-xs">{row.ref}</TableCell>
                      <TableCell>{row.project}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={row.tone}>{row.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="issues">
              <EmptyState
                icon={<InboxIcon />}
                title="No issues right now"
                description="Deployments that fail or stall will collect here."
                action={
                  <Button size="sm" asChild>
                    <Link href="/docs/components/feedback#emptystate">
                      How empty states work
                    </Link>
                  </Button>
                }
              />
            </TabsContent>
          </Tabs>
        </Section>

        <Section
          id="misc"
          title="Odds and ends"
          docs={{ href: "/docs/components", label: "Components" }}
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <Progress value={64} />
              <div className="space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>SR</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">Sam Rivera</p>
                  <p className="text-muted-foreground text-xs">Engineering</p>
                </div>
              </div>
              <Separator />
              <p className="text-sm">
                Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to open the command palette.
              </p>
            </div>
          </div>
        </Section>
      </main>

      <footer className="border-border mt-10 border-t">
        <div className="text-muted-foreground mx-auto max-w-5xl px-6 py-6 text-xs">
          Every component on this page comes from @glowitd/ui. Nothing here styles anything.
        </div>
      </footer>
    </div>
  )
}
