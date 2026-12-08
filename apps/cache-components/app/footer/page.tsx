import { SiteFooter } from "@glowitd/ui"

// The default legal line reads the year in the browser, never during the prerender.
export default function FooterPage() {
  return (
    <SiteFooter
      description="The deployment platform for teams."
      columns={[{ title: "Product", links: [{ label: "Overview", href: "/product" }] }]}
    />
  )
}
