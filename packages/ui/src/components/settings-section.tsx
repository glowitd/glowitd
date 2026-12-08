import * as React from "react"
import { cva } from "class-variance-authority"

import { cn } from "../lib/utils"
import { Label } from "./label"

const settingsSectionVariants = cva("bg-card text-card-foreground rounded-xl border shadow-sm", {
  variants: {
    variant: {
      default: "border-border",
      danger: "border-destructive",
    },
  },
  defaultVariants: { variant: "default" },
})

/**
 * A titled block of settings on a card surface. From `lg` up the title and
 * description sit in a column on the left and the controls on the right;
 * below `lg` they stack. A settings page is a stack of these, with no layout
 * code of its own.
 *
 * ```tsx
 * <SettingsSection
 *   title="General"
 *   description="How the project appears across the workspace."
 *   footer={<Button size="sm">Save</Button>}
 * >
 *   <form className="space-y-4">…</form>
 * </SettingsSection>
 * ```
 *
 * The title is an `h2`, because the page's `PageHeader` is the `h1`. Inside a
 * tab whose own heading is an `h2`, pass `as="h3"`, so no level is skipped.
 *
 * `variant="danger"` marks irreversible actions (delete a project, transfer
 * ownership) with a destructive border and title. It has no destructive fill:
 * the button inside is already `variant="destructive"`.
 *
 * `children` is either your own form, built with `Form`, or a list of
 * `SettingsRow`s. `footer` usually holds the save button, right-aligned under
 * a hairline.
 */
function SettingsSection({
  className,
  title,
  description,
  footer,
  as: Title = "h2",
  variant = "default",
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** Under the controls, right-aligned: usually the save button. */
  footer?: React.ReactNode
  /** The title's heading level. Default `h2`. */
  as?: "h2" | "h3" | "h4"
  /** `"danger"` for irreversible actions. Default `"default"`. */
  variant?: "default" | "danger"
}) {
  return (
    <section
      data-slot="settings-section"
      data-variant={variant}
      className={cn(settingsSectionVariants({ variant }), className)}
      {...props}
    >
      <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
        <div className="space-y-1.5">
          <Title
            className={cn(
              "text-base leading-snug font-semibold",
              variant === "danger" ? "text-destructive" : "text-foreground",
            )}
          >
            {title}
          </Title>
          {description ? (
            <p className="text-sm text-pretty text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <div data-slot="settings-section-content" className="min-w-0">
          {children}
        </div>
      </div>
      {footer ? (
        <div
          data-slot="settings-section-footer"
          className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-4"
        >
          {footer}
        </div>
      ) : null}
    </section>
  )
}

/**
 * One setting inside a `SettingsSection`: a label and description on one
 * side, the control (`Switch`, `Select`, `Button`) on the other, with a
 * hairline between rows. Below `sm` the control drops under the label.
 *
 * ```tsx
 * <SettingsRow
 *   label="Preview deployments"
 *   description="Deploy every pull request to its own URL."
 *   htmlFor="previews"
 * >
 *   <Switch id="previews" aria-describedby="previews-description" defaultChecked />
 * </SettingsRow>
 * ```
 *
 * Associate the label with the control, so a screen reader names it:
 * - `htmlFor` is the control's `id`. The label becomes a `<label for>`,
 *   which names inputs, switches, checkboxes and select triggers, and a click
 *   on it focuses the control.
 * - `id` is given to the label text instead, for a control that a `<label>`
 *   cannot name, such as a `RadioGroup`: pass `aria-labelledby={id}` to it.
 *   Without `htmlFor` the label renders as a paragraph, not a `<label>`.
 *
 * The description's id is the `htmlFor` (or `id`) with `-description` on the
 * end. Pass it to the control as `aria-describedby`, so the description is
 * read with the label. A `Button` names itself, so a row whose control is a
 * button needs neither.
 */
function SettingsRow({
  className,
  label,
  description,
  htmlFor,
  id,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "id"> & {
  label: React.ReactNode
  description?: React.ReactNode
  /** The control's `id`. The label becomes a `<label for>` it. */
  htmlFor?: string
  /** An id for the label, for a control named with `aria-labelledby`. */
  id?: string
}) {
  const base = htmlFor ?? id
  const descriptionId = base ? `${base}-description` : undefined

  return (
    <div
      data-slot="settings-row"
      className={cn(
        "flex flex-col gap-3 border-b border-border py-4 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6",
        className,
      )}
      {...props}
    >
      <div className="min-w-0 space-y-1">
        {htmlFor ? (
          <Label htmlFor={htmlFor} id={id} className="leading-snug">
            {label}
          </Label>
        ) : (
          <p id={id} className="text-sm leading-snug font-medium text-foreground">
            {label}
          </p>
        )}
        {description ? (
          <p id={descriptionId} className="text-sm text-pretty text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div data-slot="settings-row-control" className="flex shrink-0 items-center gap-2">
        {children}
      </div>
    </div>
  )
}

export { SettingsSection, SettingsRow }
