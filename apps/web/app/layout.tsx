import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { GlowProvider } from "@glow/ui"

import "./globals.css"

// Wire the two font families the design system expects.
const sans = Inter({ subsets: ["latin"], variable: "--font-glow-sans", display: "swap" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-glow-mono", display: "swap" })

export const metadata: Metadata = {
  title: "Glow — design system",
  description: "The shared component library and design system for GFS Next.js apps.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body>
        <GlowProvider>{children}</GlowProvider>
      </body>
    </html>
  )
}
