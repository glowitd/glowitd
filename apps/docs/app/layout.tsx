import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { RootProvider } from "fumadocs-ui/provider/next"

import { DocsSiteFooter } from "@/components/site-footer"
import { SkipLink } from "@/components/skip-link"
import { defaultOgImage, feeds } from "@/lib/metadata"
import { site } from "@/lib/site"

import "./global.css"

const sans = Inter({ subsets: ["latin"], variable: "--font-glow-sans", display: "swap" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-glow-mono", display: "swap" })

/**
 * Site-wide defaults. Pages add their own title, description, canonical URL and
 * Open Graph tags through `pageMetadata` (lib/metadata.ts). There is no default
 * canonical here on purpose: every page would inherit it and claim to be "/".
 */
export const metadata: Metadata = {
  // Resolves every relative metadata URL. The host is not live yet (#13); this
  // is correct as soon as it is.
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { types: feeds },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.description,
    images: [{ url: defaultOgImage, width: 1200, height: 630, alt: site.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
    images: [defaultOgImage],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        {/* First in the tab order on every page. */}
        <SkipLink />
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
