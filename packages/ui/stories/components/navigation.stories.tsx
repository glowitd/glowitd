import type { Meta, StoryObj } from "@storybook/react"
import { BoxesIcon, GaugeIcon, RocketIcon, RotateCcwIcon, ShieldCheckIcon } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../src/components/accordion"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../src/components/breadcrumb"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../src/components/pagination"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "../../src/components/navigation-menu"
import { navigationMenuTriggerStyle } from "../../src/lib/navigation-menu-style"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../src/components/tabs"

const meta: Meta = { title: "Components/Navigation", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

export const TabsExample: Story = {
  name: "Tabs",
  render: () => (
    <Tabs defaultValue="overview" className="max-w-xl">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="events">Events</TabsTrigger>
        <TabsTrigger value="logs">Logs</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-muted-foreground text-sm">
        One project, four regions, one deployment.
      </TabsContent>
      <TabsContent value="events" className="text-muted-foreground text-sm">
        Every build and deploy event, newest first.
      </TabsContent>
      <TabsContent value="logs" className="text-muted-foreground text-sm">
        The build output and its logs.
      </TabsContent>
    </Tabs>
  ),
}

export const AccordionExample: Story = {
  name: "Accordion",
  render: () => (
    <Accordion type="single" collapsible className="max-w-xl">
      <AccordionItem value="a">
        <AccordionTrigger>Which frameworks are supported?</AccordionTrigger>
        <AccordionContent>
          Anything with a build command and an output directory. The common ones are detected
          automatically.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>What happens when a build fails?</AccordionTrigger>
        <AccordionContent>
          The previous deployment keeps serving traffic. A failed build never replaces a working
          one.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="c">
        <AccordionTrigger>Can we bring our own CI?</AccordionTrigger>
        <AccordionContent>
          Yes. Build on your own runners and push the artefact, or let Acme build it.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
}

export const Breadcrumbs: Story = {
  render: () => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Operations</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Projects</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>checkout-service</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
}

export const PaginationExample: Story = {
  name: "Pagination",
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#" isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#">3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
}

const products = [
  { icon: <RocketIcon />, title: "Deployments", description: "A preview URL for every branch.", href: "#deployments" },
  { icon: <RotateCcwIcon />, title: "Rollbacks", description: "Any earlier deploy, one click away.", href: "#rollbacks" },
  { icon: <GaugeIcon />, title: "Analytics", description: "Real-user speed for every route.", href: "#analytics" },
  { icon: <ShieldCheckIcon />, title: "Firewall", description: "Block bad traffic at the edge.", href: "#firewall" },
]

const resources = [
  { title: "Docs", description: "Guides and the API reference.", href: "#docs" },
  { title: "Changelog", description: "What shipped this week.", href: "#changelog" },
  { title: "Templates", description: "Starter projects for every framework.", href: "#templates" },
]

/**
 * A marketing header's mega menu: "Product" opens a featured link beside a
 * grid of products, "Resources" a short list, and "Pricing" and "Branches"
 * are plain links styled to match the triggers. "Branches" is the current page.
 */
export const NavigationMenuMegaMenu: Story = {
  name: "Navigation menu (mega menu)",
  render: () => (
    <div className="min-h-[26rem]">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Product</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-[calc(100vw-3rem)] gap-2 md:w-[40rem] md:grid-cols-[14rem_1fr]">
                <NavigationMenuLink
                  href="#platform"
                  className="bg-muted justify-end gap-2 p-4"
                >
                  <BoxesIcon className="text-brand size-6" />
                  <span className="text-base font-medium">The platform</span>
                  <span className="text-muted-foreground">
                    Build, preview and ship every branch from one place.
                  </span>
                </NavigationMenuLink>
                <ul className="grid gap-1 sm:grid-cols-2">
                  {products.map((p) => (
                    <li key={p.title}>
                      <NavigationMenuLink href={p.href} className="flex-row items-start gap-3">
                        {p.icon}
                        <span className="grid gap-1">
                          <span className="font-medium">{p.title}</span>
                          <span className="text-muted-foreground">{p.description}</span>
                        </span>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[calc(100vw-3rem)] gap-1 md:w-80">
                {resources.map((r) => (
                  <li key={r.title}>
                    <NavigationMenuLink href={r.href}>
                      <span className="font-medium">{r.title}</span>
                      <span className="text-muted-foreground">{r.description}</span>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#pricing" className={navigationMenuTriggerStyle()}>
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem className="hidden sm:block">
            <NavigationMenuLink href="#branches" active className={navigationMenuTriggerStyle()}>
              Branches
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  ),
}
