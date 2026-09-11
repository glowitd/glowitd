import * as React from "react"

import { cn } from "../lib/utils"
import { Badge } from "../components/badge"

export type PropDefinition = {
  name: string
  /** The TypeScript type, verbatim. Rendered in mono and allowed to wrap. */
  type: string
  /** Source text, e.g. `"default"` or `false`. Omit when there is none. */
  defaultValue?: string
  required?: boolean
  description?: React.ReactNode
  /** Marks the row and adds a note. Pass the replacement's name. */
  deprecated?: React.ReactNode
}

export type PropsTableProps = React.ComponentProps<"div"> & {
  props: PropDefinition[]
  /** Heading above the table — usually the component name. */
  title?: React.ReactNode
}

/**
 * The API table for a component's props.
 *
 * ```mdx
 * <PropsTable
 *   title="Button"
 *   props={[
 *     { name: "variant", type: '"default" | "outline" | "ghost"', defaultValue: '"default"' },
 *     { name: "asChild", type: "boolean", defaultValue: "false",
 *       description: "Render the child element instead of a button." },
 *   ]}
 * />
 * ```
 *
 * Lays out as a table on wide screens and as stacked cards on narrow ones — a
 * props table squeezed into a phone is unreadable, and horizontal scrolling
 * hides the type, which is the part people came for.
 */
function PropsTable({ className, props: definitions, title, ...rest }: PropsTableProps) {
  return (
    <div data-slot="props-table" className={cn("my-6", className)} {...rest}>
      {title ? (
        <p className="eyebrow text-muted-foreground mb-3">{title}</p>
      ) : null}

      {/* Narrow: one card per prop. */}
      <div className="border-border divide-border flex flex-col divide-y rounded-lg border md:hidden">
        {definitions.map((definition) => (
          <div key={definition.name} className="flex flex-col gap-1.5 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <code className="text-foreground font-mono text-sm font-medium">
                {definition.name}
              </code>
              {definition.required ? (
                <Badge variant="outline" className="text-[10px]">
                  required
                </Badge>
              ) : null}
              {definition.deprecated ? (
                <Badge variant="warning" className="text-[10px]">
                  deprecated
                </Badge>
              ) : null}
            </div>
            <code className="text-brand font-mono text-xs break-words">{definition.type}</code>
            {definition.defaultValue ? (
              <p className="text-muted-foreground m-0 font-mono text-xs">
                default: {definition.defaultValue}
              </p>
            ) : null}
            {definition.description ? (
              <p className="text-muted-foreground m-0 text-sm text-pretty">
                {definition.description}
              </p>
            ) : null}
            {definition.deprecated ? (
              <p className="text-warning m-0 text-sm">{definition.deprecated}</p>
            ) : null}
          </div>
        ))}
      </div>

      {/* Wide: a real table. */}
      <div className="border-border hidden overflow-hidden rounded-lg border md:block">
        <table className="m-0 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-border bg-surface-raised border-b">
              <th scope="col" className="text-muted-foreground px-4 py-2.5 font-medium">
                Prop
              </th>
              <th scope="col" className="text-muted-foreground px-4 py-2.5 font-medium">
                Type
              </th>
              <th scope="col" className="text-muted-foreground px-4 py-2.5 font-medium">
                Default
              </th>
              <th scope="col" className="text-muted-foreground px-4 py-2.5 font-medium">
                Description
              </th>
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {definitions.map((definition) => (
              <tr key={definition.name} className="align-top">
                <td className="px-4 py-3">
                  <code className="font-mono text-sm font-medium whitespace-nowrap">
                    {definition.name}
                  </code>
                  {definition.required ? (
                    <span className="text-destructive ml-0.5" title="Required">
                      *
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <code className="text-brand font-mono text-xs break-words">
                    {definition.type}
                  </code>
                </td>
                <td className="text-muted-foreground px-4 py-3">
                  {definition.defaultValue ? (
                    <code className="font-mono text-xs whitespace-nowrap">
                      {definition.defaultValue}
                    </code>
                  ) : (
                    <span aria-hidden>—</span>
                  )}
                </td>
                <td className="text-muted-foreground px-4 py-3 text-pretty">
                  {definition.description}
                  {definition.deprecated ? (
                    <span className="text-warning block pt-1">
                      Deprecated. {definition.deprecated}
                    </span>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {definitions.some((d) => d.required) ? (
        <p className="text-muted-foreground mt-2 hidden text-xs md:block">
          <span className="text-destructive">*</span> required
        </p>
      ) : null}
    </div>
  )
}

export { PropsTable }
