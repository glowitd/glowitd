import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Badge } from "../components/badge"
import { Section, SectionHeading } from "./section"
import { Stagger, StaggerItem } from "./motion"

export type Integration = {
  name: React.ReactNode
  /** The partner's logo or icon element. */
  logo?: React.ReactNode
  description?: React.ReactNode
  href?: string
  /** "Beta", "Coming soon". */
  status?: React.ReactNode
}

export type IntegrationGridProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  integrations: Integration[]
  /**
   * "tiles" — logo and name only, dense. Good for 12+ partners. Default.
   * "cards" — logo, name and a line of description. Good for 3–9.
   */
  variant?: "tiles" | "cards"
  columns?: 3 | 4 | 5 | 6
  action?: React.ReactNode
  tone?: "default" | "muted" | "inverted"
}

const COLUMNS = {
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  6: "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6",
} as const

/**
 * The "works with everything you already use" section.
 *
 * ```tsx
 * <IntegrationGrid
 *   eyebrow="Integrations"
 *   title="Works with what you already use"
 *   variant="cards"
 *   integrations={[
 *     { name: "GitHub", logo: <GitHubMark />, description: "Deploy on push.", href: "/integrations/github" },
 *   ]}
 * />
 * ```
 */
function IntegrationGrid({
  className,
  eyebrow,
  title,
  description,
  integrations,
  variant = "tiles",
  columns = 4,
  action,
  tone = "default",
  ...props
}: IntegrationGridProps) {
  return (
    <Section data-slot="integration-grid" tone={tone} width="wide" className={className} {...props}>
      {title ? (
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
          className="mb-14"
        />
      ) : null}

      <Stagger className={cn("grid gap-4", COLUMNS[columns])}>
        {integrations.map((integration, i) => {
          const interactive = Boolean(integration.href)
          return (
            <StaggerItem key={i} className="h-full">
              <div
                className={cn(
                  "group border-border bg-card relative flex h-full rounded-xl border transition-colors",
                  interactive && "hover:border-primary/50",
                  variant === "tiles"
                    ? "flex-col items-center justify-center gap-3 p-6 text-center"
                    : "flex-col gap-3 p-5"
                )}
              >
                {integration.logo ? (
                  <div
                    className={cn(
                      "text-muted-foreground flex h-8 items-center [&_img]:h-full [&_img]:w-auto [&_svg]:h-full [&_svg]:w-auto",
                      variant === "tiles" && "justify-center"
                    )}
                  >
                    {integration.logo}
                  </div>
                ) : null}

                <div className={cn("flex flex-1 flex-col gap-1.5", variant === "tiles" && "gap-1")}>
                  <p className="flex items-center gap-2 text-sm font-medium">
                    {integration.href ? (
                      <a
                        href={integration.href}
                        className="focus-visible:ring-ring rounded-sm focus-visible:ring-2 focus-visible:outline-none"
                      >
                        <span className="absolute inset-0" aria-hidden />
                        {integration.name}
                      </a>
                    ) : (
                      integration.name
                    )}
                    {integration.status ? (
                      <Badge variant="muted" className="text-[10px]">
                        {integration.status}
                      </Badge>
                    ) : null}
                  </p>
                  {variant === "cards" && integration.description ? (
                    <p className="text-muted-foreground text-sm text-pretty">
                      {integration.description}
                    </p>
                  ) : null}
                </div>

                {variant === "cards" && interactive ? (
                  <ArrowRightIcon className="text-muted-foreground group-hover:text-brand size-4 transition-colors" />
                ) : null}
              </div>
            </StaggerItem>
          )
        })}
      </Stagger>

      {action ? <div className="mt-12 flex justify-center">{action}</div> : null}
    </Section>
  )
}

export { IntegrationGrid }
