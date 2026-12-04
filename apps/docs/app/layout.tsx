import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { RootProvider } from "fumadocs-ui/provider/next"

import { DocsSiteFooter } from "@/components/site-footer"

import "./global.css"

const sans = Inter({ subsets: ["latin"], variable: "--font-glow-sans", display: "swap" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-glow-mono", display: "swap" })

export const metadata: Metadata = {
  title: { default: "Glow", template: "%s · Glow" },
  description: "An open-source design system for Next.js App Router apps.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        {/* Fumadocs' RootProvider owns theming here (it wraps next-themes itself),
            so this app uses it rather than GlowProvider — two theme providers
            would fight over the class on <html>. */}
        <RootProvider>
          {children}
          <DocsSiteFooter />
        </RootProvider>
      </body>
    </html>
  )
}
