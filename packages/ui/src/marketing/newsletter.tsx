"use client"

import * as React from "react"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import { Input } from "../components/input"
import { Label } from "../components/label"
import { Section, SectionHeading } from "./section"

export type NewsletterFormProps = Omit<React.ComponentProps<"form">, "onSubmit" | "action"> & {
  /**
   * Called with the email address. Return a promise and the button shows a
   * pending state until it settles; throw to show an error.
   *
   * Omit it and supply `action` instead to post to a Server Action or endpoint.
   */
  onSubscribe?: (email: string) => void | Promise<void>
  /** A Server Action or URL, used when `onSubscribe` is not given. */
  action?: React.ComponentProps<"form">["action"]
  placeholder?: string
  submitLabel?: React.ReactNode
  /** Consent line under the field. Say what you will actually send. */
  note?: React.ReactNode
  successMessage?: React.ReactNode
  /** Accessible label for the email field. Visually hidden. */
  label?: string
  /** Stack the field and button instead of sitting them side by side. */
  stacked?: boolean
}

/**
 * Email capture. Handles its own pending, error and success states.
 *
 * ```tsx
 * <NewsletterForm
 *   onSubscribe={async (email) => { await subscribe(email) }}
 *   note="One email a month. Unsubscribe any time."
 * />
 * ```
 */
function NewsletterForm({
  className,
  onSubscribe,
  action,
  placeholder = "you@company.com",
  submitLabel = "Subscribe",
  note,
  successMessage = "Thanks — check your inbox to confirm.",
  label = "Email address",
  stacked = false,
  ...props
}: NewsletterFormProps) {
  const id = React.useId()
  const [status, setStatus] = React.useState<"idle" | "pending" | "done" | "error">("idle")
  const [message, setMessage] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (!onSubscribe) return // let the native `action` submit
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get("email") ?? "")
    setStatus("pending")
    setMessage(null)
    try {
      await onSubscribe(email)
      setStatus("done")
    } catch (error) {
      setStatus("error")
      setMessage(error instanceof Error ? error.message : "Something went wrong. Try again.")
    }
  }

  if (status === "done") {
    return (
      <p data-slot="newsletter-form" className={cn("text-success text-sm", className)} role="status">
        {successMessage}
      </p>
    )
  }

  return (
    <form
      data-slot="newsletter-form"
      className={cn("flex w-full flex-col gap-2", className)}
      onSubmit={handleSubmit}
      action={onSubscribe ? undefined : action}
      {...props}
    >
      <div className={cn("flex gap-2", stacked && "flex-col")}>
        <Label htmlFor={id} className="sr-only">
          {label}
        </Label>
        <Input
          id={id}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={placeholder}
          aria-invalid={status === "error" || undefined}
          aria-describedby={message ? `${id}-message` : undefined}
          className="flex-1"
        />
        <Button type="submit" disabled={status === "pending"}>
          {status === "pending" ? "Subscribing…" : submitLabel}
        </Button>
      </div>
      {message ? (
        <p id={`${id}-message`} role="alert" className="text-destructive text-xs">
          {message}
        </p>
      ) : note ? (
        <p className="text-muted-foreground text-xs">{note}</p>
      ) : null}
    </form>
  )
}

export type NewsletterSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  tone?: "default" | "muted" | "inverted"
} & Pick<NewsletterFormProps, "onSubscribe" | "action" | "note" | "submitLabel" | "placeholder">

/** A full band wrapped around `NewsletterForm`. */
function NewsletterSection({
  className,
  eyebrow,
  title = "Keep up with what we ship",
  description,
  tone = "muted",
  onSubscribe,
  action,
  note,
  submitLabel,
  placeholder,
  ...props
}: NewsletterSectionProps) {
  return (
    <Section
      data-slot="newsletter-section"
      tone={tone}
      size="sm"
      width="prose"
      className={className}
      {...props}
    >
      <div className="flex flex-col items-center gap-8 text-center">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
          size="sm"
        />
        <NewsletterForm
          className="max-w-md"
          onSubscribe={onSubscribe}
          action={action}
          note={note}
          submitLabel={submitLabel}
          placeholder={placeholder}
        />
      </div>
    </Section>
  )
}

export { NewsletterForm, NewsletterSection }
