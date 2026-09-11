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
  Eyebrow,
  Input,
  Kbd,
  Label,
  PageHeader,
  Progress,
  Separator,
  Skeleton,
  Slider,
  Spinner,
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
} from "@glow/ui"
import {
  CheckCircle2Icon,
  DownloadIcon,
  InboxIcon,
  InfoIcon,
  PlusIcon,
  TriangleAlertIcon,
  XOctagonIcon,
} from "lucide-react"

const SHIPMENTS = [
  { ref: "GFS-104882", carrier: "DPD", status: "Delivered", tone: "success" },
  { ref: "GFS-104883", carrier: "Evri", status: "In transit", tone: "info" },
  { ref: "GFS-104884", carrier: "Royal Mail", status: "Delayed", tone: "warning" },
  { ref: "GFS-104885", carrier: "Amazon Logistics", status: "Failed", tone: "destructive" },
] as const

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <Eyebrow>{title}</Eyebrow>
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
              v0.1.0
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" asChild>
              <a href="http://localhost:6006">Storybook</a>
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
              <Button variant="outline" size="sm">
                <DownloadIcon /> Registry
              </Button>
              <Button size="sm">
                <PlusIcon /> Start a project
              </Button>
            </>
          }
        />

        <Section id="install" title="Install">
          <CodeBlock>{`pnpm add @glow/ui

# next.config.ts
export default { transpilePackages: ["@glow/ui"] }

# app/layout.tsx
import "@glow/ui/styles.css"
import { GlowProvider } from "@glow/ui"
// <GlowProvider>{children}</GlowProvider>`}</CodeBlock>
          <p className="text-muted-foreground text-sm">
            Or pull individual components into a project with the shadcn CLI:{" "}
            <Code>npx shadcn@latest add {"<origin>"}/r/button.json</Code>
          </p>
        </Section>

        <Section id="metrics" title="Stats">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat
              label="Booked today"
              value="1,284"
              trend={{ direction: "up", value: "+8.2%" }}
            />
            <Stat label="In transit" value="613" hint="Across four carriers" />
            <Stat
              label="Failures"
              value="4"
              trend={{ direction: "down", value: "3 fewer", inverted: true }}
            />
          </div>
        </Section>

        <Section id="buttons" title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
            <Button variant="destructive">Destructive</Button>
            <Button disabled>
              <Spinner className="text-current" /> Saving
            </Button>
          </div>
        </Section>

        <Section id="badges" title="Badges">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="muted">Muted</Badge>
            <Badge variant="success">Delivered</Badge>
            <Badge variant="warning">Delayed</Badge>
            <Badge variant="info">In transit</Badge>
            <Badge variant="destructive">Failed</Badge>
          </div>
        </Section>

        <Section id="alerts" title="Alerts">
          <div className="grid gap-3">
            <Alert variant="info">
              <InfoIcon />
              <AlertTitle>Scheduled maintenance</AlertTitle>
              <AlertDescription>
                Bookings pause between 02:00 and 02:30 on Sunday.
              </AlertDescription>
            </Alert>
            <Alert variant="success">
              <CheckCircle2Icon />
              <AlertTitle>Deployed</AlertTitle>
              <AlertDescription>carrier-proxy-host is live on production.</AlertDescription>
            </Alert>
            <Alert variant="warning">
              <TriangleAlertIcon />
              <AlertTitle>Rate limit close</AlertTitle>
              <AlertDescription>92% of the hourly Evri quota is used.</AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <XOctagonIcon />
              <AlertTitle>Booking failed</AlertTitle>
              <AlertDescription>
                The carrier rejected the consignment: invalid postcode.
              </AlertDescription>
            </Alert>
          </div>
        </Section>

        <Section id="forms" title="Forms">
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle>Book a collection</CardTitle>
              <CardDescription>Fields inherit the token layer automatically.</CardDescription>
              <CardAction>
                <Badge variant="outline">Draft</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="ref">Reference</Label>
                <Input id="ref" placeholder="GFS-000000" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pc">Collection postcode</Label>
                <Input id="pc" defaultValue="XX" aria-invalid />
                <p className="text-destructive text-xs">Enter a valid UK postcode.</p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes">Driver instructions</Label>
                <Textarea id="notes" rows={3} placeholder="Gate code 4821…" />
              </div>
              <div className="grid gap-2">
                <Label>Parcel weight</Label>
                <Slider defaultValue={[12]} max={30} step={1} />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="sig" defaultChecked />
                <Label htmlFor="sig" className="font-normal">
                  Require a signature
                </Label>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="email" className="font-normal">
                  Email the recipient
                </Label>
                <Switch id="email" defaultChecked />
              </div>
            </CardContent>
          </Card>
        </Section>

        <Section id="data" title="Data">
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="issues">Issues</TabsTrigger>
            </TabsList>
            <TabsContent value="all">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Carrier</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SHIPMENTS.map((row) => (
                    <TableRow key={row.ref}>
                      <TableCell className="font-mono text-xs">{row.ref}</TableCell>
                      <TableCell>{row.carrier}</TableCell>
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
                description="Consignments a carrier rejects or delays will collect here."
                action={<Button size="sm">Review carriers</Button>}
              />
            </TabsContent>
          </Tabs>
        </Section>

        <Section id="misc" title="Odds and ends">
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
                  <AvatarFallback>JC</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">John Clarke</p>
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
          Glow — palette derived from the Carrier Proxy Replatform deck.
        </div>
      </footer>
    </div>
  )
}
