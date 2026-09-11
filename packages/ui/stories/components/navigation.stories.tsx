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
