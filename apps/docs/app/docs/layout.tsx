import { DocsLayout } from "fumadocs-ui/layouts/docs"
import { GlowProvider } from "@glowitd/ui"

import { baseOptions } from "@/app/layout.config"
import { source } from "@/lib/source"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    // The live previews need the toast portal and tooltip context. `theme={false}`
    // because Fumadocs' RootProvider already owns the theme class on <html>.
    <GlowProvider theme={false}>
      <DocsLayout tree={source.pageTree} {...baseOptions}>
        {children}
      </DocsLayout>
    </GlowProvider>
  )
}
