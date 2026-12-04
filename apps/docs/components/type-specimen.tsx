/**
 * The Typography page's two scales, each row set in its own classes.
 *
 * The class shown beside a sample is the string that styles it, so the label
 * and the rendering cannot disagree. Every class is written out in full:
 * Tailwind finds them by scanning this file.
 */

const SCALES = {
  app: [
    { role: "Page title", className: "text-2xl font-semibold tracking-tight", sample: "Projects" },
    { role: "Section heading", className: "text-lg font-semibold", sample: "Recent deployments" },
    { role: "Label", className: "text-sm font-medium", sample: "Project name" },
    { role: "Body", className: "text-sm", sample: "Everything your team has deployed, newest first." },
    { role: "Caption", className: "text-xs text-muted-foreground", sample: "Deployed 4 minutes ago from main" },
  ],
  display: [
    { role: "30px", className: "text-display-xs", sample: "Ship on Friday" },
    { role: "36px", className: "text-display-sm", sample: "Ship on Friday" },
    { role: "48px", className: "text-display-md", sample: "Ship on Friday" },
    { role: "60px", className: "text-display-lg", sample: "Ship on Friday" },
    { role: "72px", className: "text-display-xl", sample: "Ship it" },
    { role: "88px", className: "text-display-2xl", sample: "Ship it" },
  ],
} as const

export function TypeSpecimen({ scale }: { scale: keyof typeof SCALES }) {
  return (
    <div className="not-prose border-border bg-background text-foreground my-6 divide-y divide-border overflow-hidden rounded-lg border">
      {SCALES[scale].map((row) => (
        <div
          key={row.className}
          className="grid gap-2 p-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-baseline sm:gap-6"
        >
          <div className="min-w-0 space-y-0.5">
            <code className="block font-mono text-xs break-words">{row.className}</code>
            <span className="text-muted-foreground block text-xs">{row.role}</span>
          </div>
          <p className={`${row.className} min-w-0 break-words`}>{row.sample}</p>
        </div>
      ))}
    </div>
  )
}
