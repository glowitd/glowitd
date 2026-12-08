import { GlowProvider } from "@glowitd/ui"
import "./globals.css"

export const metadata = { title: "Glow with Cache Components" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <GlowProvider>{children}</GlowProvider>
      </body>
    </html>
  )
}
