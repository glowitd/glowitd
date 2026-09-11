import * as React from "react"

import { cn } from "../lib/utils"

/**
 * A numbered walkthrough. In MDX, write headings and let the rail number them —
 * do not number the headings yourself:
 *
 * ```mdx
 * <Steps>
 *
 * ### Install the package
 * <InstallCommand packages="@glowitd/ui" />
 *
 * ### Import the stylesheet
 * ```tsx
 * import "@glowitd/ui/styles.css"
 * ```
 *
 * </Steps>
 * ```
 *
 * The counter is CSS, so inserting a step renumbers the rest with no edits.
 *
 * Note that it counts **headings**, not children. MDX flattens a step into
 * sibling nodes — an `h3` followed by a paragraph followed by a code block —
 * so numbering every direct child would number the prose too.
 */
function Steps({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="steps"
      className={cn(
        "border-border [counter-reset:step] relative my-6 mb-12 ml-4 border-l pl-8",
        // Each h3 — whether a direct child from MDX, or nested inside a <Step> —
        // increments the counter and hangs a marker on the rail.
        "[&_h3]:relative [&_h3]:mt-10 [&_h3]:mb-3 [&_h3]:text-base [&_h3]:font-semibold",
        "[&>h3:first-child]:mt-0 [&>[data-slot=step]:first-child_h3]:mt-0",
        "[&_h3]:before:absolute [&_h3]:before:top-1/2 [&_h3]:before:-left-[2.9rem]",
        "[&_h3]:before:-translate-y-1/2 [&_h3]:before:flex [&_h3]:before:size-7",
        "[&_h3]:before:items-center [&_h3]:before:justify-center [&_h3]:before:rounded-full",
        "[&_h3]:before:border [&_h3]:before:border-border [&_h3]:before:bg-background",
        "[&_h3]:before:font-mono [&_h3]:before:text-xs [&_h3]:before:font-medium",
        "[&_h3]:before:text-brand [&_h3]:before:[counter-increment:step]",
        "[&_h3]:before:content-[counter(step)]",
        // A step's own content should not carry the heading's top margin.
        "[&>[data-slot=step]]:mt-10 [&>[data-slot=step]:first-child]:mt-0",
        "[&>[data-slot=step]_h3]:mt-0",
        className
      )}
      {...props}
    />
  )
}

export type StepProps = Omit<React.ComponentProps<"div">, "title"> & {
  title?: React.ReactNode
}

/**
 * One step, for when you want explicit markup instead of MDX headings. The
 * `title` renders as the `h3` the counter looks for.
 *
 * Must be a child of `Steps`.
 */
function Step({ className, title, children, ...props }: StepProps) {
  return (
    <div data-slot="step" className={cn(className)} {...props}>
      {title ? <h3>{title}</h3> : null}
      {children}
    </div>
  )
}

export { Step, Steps }
