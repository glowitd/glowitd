import * as React from "react"

/**
 * Sample content for the marketing stories.
 *
 * The demo product is **Acme**, a fictional deployment platform. Using one
 * coherent imaginary product — rather than lorem ipsum — is what makes these
 * stories useful: you can see whether a block reads well with real sentences in
 * it. Everything here is a placeholder; none of it ships.
 */

/** A stand-in customer logo: a wordmark in the system's mono face. */
export function FakeLogo({ name }: { name: string }) {
  return (
    <span className="font-mono text-base font-semibold tracking-tight whitespace-nowrap">
      {name}
    </span>
  )
}

/** Deliberately well-known fictional companies, so nobody mistakes them for real customers. */
export const COMPANIES = [
  "Acme",
  "Globex",
  "Initech",
  "Umbrella",
  "Hooli",
  "Vandelay",
  "Soylent",
  "Stark",
]

export const LOGOS = COMPANIES.map((name) => <FakeLogo key={name} name={name} />)

/** A placeholder screenshot: the grid backdrop with a lime bloom over it. */
export function FakeShot({
  label = "Dashboard",
  ratio = "16/10",
}: {
  label?: string
  ratio?: string
}) {
  return (
    <div
      className="bg-surface-sunken relative w-full overflow-hidden"
      style={{ aspectRatio: ratio }}
      role="img"
      aria-label={`Screenshot of the ${label} screen`}
    >
      <div className="backdrop-grid absolute inset-0 opacity-50" />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 50% at 50% 0%, color-mix(in oklab, var(--glow-lime-300) 18%, transparent), transparent 70%)",
        }}
      />
      <div className="relative flex size-full flex-col gap-3 p-6">
        <div className="flex items-center gap-2">
          <div className="bg-primary size-2.5 rounded-sm" />
          <div className="bg-muted-foreground/30 h-2 w-24 rounded" />
        </div>
        <div className="bg-muted-foreground/20 h-2 w-1/3 rounded" />
        <div className="mt-2 grid flex-1 grid-cols-3 gap-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="border-border bg-card/60 rounded-lg border p-3">
              <div className="bg-muted-foreground/20 h-1.5 w-2/3 rounded" />
              <div className="bg-muted-foreground/30 mt-3 h-3 w-1/2 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const FEATURES = [
  {
    title: "Preview every branch",
    description: "Every push gets its own URL, with the same data and the same edge network.",
  },
  {
    title: "Roll back instantly",
    description: "Every deployment stays addressable, so reverting is a click rather than a revert.",
  },
  {
    title: "Global by default",
    description: "Your app runs in every region without a config file or a second thought.",
  },
  {
    title: "One command to start",
    description: "Point Acme at a repository and it works out the rest.",
  },
  {
    title: "Logs that make sense",
    description: "Structured, searchable and retained long enough to matter.",
  },
  {
    title: "Costs you can predict",
    description: "Usage is billed per seat, not per surprise.",
  },
]

export const QUOTES = [
  {
    quote:
      "We went from a release checklist to a merge button. Nobody has asked to go back.",
    author: "Sam Rivera",
    role: "Staff engineer",
    company: "Globex",
  },
  {
    quote:
      "Preview URLs killed the “works on my machine” conversation outright. Review is now design, product and engineering in one thread.",
    author: "Ava Chen",
    role: "Head of product",
    company: "Initech",
  },
  {
    quote:
      "The first rollback took four seconds. I timed it, because I did not believe it.",
    author: "Jordan Blake",
    role: "Platform lead",
    company: "Umbrella",
  },
]
