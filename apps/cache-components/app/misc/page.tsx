import {
  ActivityFeed,
  AppShell,
  Combobox,
  CopyButton,
  PageHeader,
  PricingTable,
  TagInput,
  ThemeToggle,
} from "@glowitd/ui"

// Client components that read the clock or the URL after mount, or hold state.
export default function MiscPage() {
  return (
    <AppShell nav={[{ label: "Home", href: "/misc" }]} actions={<ThemeToggle />} search>
      <PageHeader title="Everything else" />
      <ActivityFeed
        items={[{ id: "1", actor: { name: "Sam" }, action: "deployed", time: "2026-11-30T14:05:00Z" }]}
      />
      <CopyButton value="abc" label="Copy" />
      <Combobox aria-label="Fruit" options={[{ value: "a", label: "Apple" }]} />
      <TagInput aria-label="Tags" defaultValue={["a"]} />
      <PricingTable tiers={[{ name: "Team", price: { monthly: "$20", annual: "$16" }, features: ["SSO"] }]} />
    </AppShell>
  )
}
