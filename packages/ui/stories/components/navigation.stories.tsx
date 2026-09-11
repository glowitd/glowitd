import type { Meta, StoryObj } from "@storybook/react"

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
        <TabsTrigger value="label">Label</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-muted-foreground text-sm">
        One consignment, three carriers, a single host.
      </TabsContent>
      <TabsContent value="events" className="text-muted-foreground text-sm">
        Every tracking event the carrier has published.
      </TabsContent>
      <TabsContent value="label" className="text-muted-foreground text-sm">
        The generated shipping label.
      </TabsContent>
    </Tabs>
  ),
}

export const AccordionExample: Story = {
  name: "Accordion",
  render: () => (
    <Accordion type="single" collapsible className="max-w-xl">
      <AccordionItem value="a">
        <AccordionTrigger>Stack drift</AccordionTrigger>
        <AccordionContent>
          Jest in some, Vitest in others. ESLint here, Biome there. No shared baseline.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>Framework optional</AccordionTrigger>
        <AccordionContent>
          Some proxies never adopted the API host framework; others used only parts of it.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="c">
        <AccordionTrigger>Split context</AccordionTrigger>
        <AccordionContent>
          Separate projects meant no single place to reason over the whole estate.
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
          <BreadcrumbLink href="#">Shipments</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>GFS-104882</BreadcrumbPage>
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
