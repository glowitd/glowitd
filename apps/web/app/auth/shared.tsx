export function Wordmark() {
  return (
    <a href="/" className="flex items-center gap-2">
      <span className="bg-primary size-3 rounded-sm" />
      <span className="font-mono text-sm font-semibold tracking-tight">glow</span>
    </a>
  )
}

export const legal = (
  <>
    By continuing you agree to our{" "}
    <a href="#" className="underline underline-offset-4">
      terms
    </a>{" "}
    and{" "}
    <a href="#" className="underline underline-offset-4">
      privacy policy
    </a>
    .
  </>
)
