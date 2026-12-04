import type { Metadata } from "next"

// The page is a client component (its handlers are functions), so its title lives here.
export const metadata: Metadata = { title: "Forgot password demo" }

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
