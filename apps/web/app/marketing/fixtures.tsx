/**
 * Placeholder content for the demo marketing page. Real apps replace these with
 * their own logo and `next/image` screenshots — every block takes the element,
 * so nothing about the block changes.
 */

export function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <span className="bg-primary size-3 rounded-sm" />
      <span className="font-mono text-sm font-semibold tracking-tight">glow</span>
    </span>
  )
}

export function FakeLogo({ name }: { name: string }) {
  return (
    <span className="font-mono text-base font-semibold tracking-tight whitespace-nowrap">
      {name}
    </span>
  )
}

export function FakeShot({
  label = "Shipments",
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
