import * as React from "react"

import { cn } from "../lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/accordion"
import { Section, SectionHeading } from "./section"
import { Reveal } from "./motion"

export type FaqItem = {
  question: React.ReactNode
  answer: React.ReactNode
}

export type FaqProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  items: FaqItem[]
  /**
   * "stacked" — heading above, questions below. Default.
   * "split"   — heading in a sticky left column, questions right. Good for 8+.
   */
  layout?: "stacked" | "split"
  /** Allow several answers open at once. Default false. */
  multiple?: boolean
  /** Anything after the questions — usually "Still stuck? Talk to us". */
  footer?: React.ReactNode
  tone?: "default" | "muted" | "inverted"
}

function Questions({ items, multiple }: { items: FaqItem[]; multiple: boolean }) {
  const props = multiple
    ? ({ type: "multiple" } as const)
    : ({ type: "single", collapsible: true } as const)

  return (
    <Accordion {...props} className="w-full">
      {items.map((item, i) => (
        <AccordionItem key={i} value={`item-${i}`}>
          <AccordionTrigger className="text-left text-base font-medium">
            {item.question}
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground text-sm text-pretty">
            {item.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

/**
 * Frequently asked questions, rendered as an accordion.
 *
 * ```tsx
 * <Faq
 *   layout="split"
 *   title="Questions"
 *   items={[{ question: "Does it work with the App Router?", answer: "Yes — …" }]}
 *   footer={<Button variant="outline">Talk to an engineer</Button>}
 * />
 * ```
 *
 * Keep answers short. If an answer needs three paragraphs, it wants its own page.
 */
function Faq({
  className,
  eyebrow,
  title = "Frequently asked questions",
  description,
  items,
  layout = "stacked",
  multiple = false,
  footer,
  tone = "default",
  ...props
}: FaqProps) {
  if (layout === "split") {
    return (
      <Section data-slot="faq" tone={tone} className={className} {...props}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionHeading eyebrow={eyebrow} title={title} description={description} size="sm" />
            {footer ? <div className="mt-8">{footer}</div> : null}
          </div>
          <Reveal from="none">
            <Questions items={items} multiple={multiple} />
          </Reveal>
        </div>
      </Section>
    )
  }

  return (
    <Section data-slot="faq" tone={tone} width="prose" className={className} {...props}>
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        description={description}
        align="center"
        className={cn("mb-12")}
      />
      <Reveal from="none">
        <Questions items={items} multiple={multiple} />
      </Reveal>
      {footer ? <div className="mt-10 flex justify-center">{footer}</div> : null}
    </Section>
  )
}

export { Faq }
