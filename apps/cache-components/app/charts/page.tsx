import { AreaChart, BarChart, DonutChart, LineChart, Sparkline } from "@glowitd/ui"

const data = [
  { day: "Mon", deploys: 4, failed: 1 },
  { day: "Tue", deploys: 7, failed: 0 },
  { day: "Wed", deploys: 5, failed: 2 },
]
const series = [
  { key: "deploys" as const, label: "Deploys" },
  { key: "failed" as const, label: "Failed" },
]

// Recharts calls `Math.random()` while rendering; each chart's own Suspense
// boundary keeps that out of the prerender.
export default function ChartsPage() {
  return (
    <main>
      <h1>Charts</h1>
      <LineChart aria-label="Deploys per day" data={data} x="day" series={series} />
      <AreaChart aria-label="Deploys per day, as an area" data={data} x="day" series={series} />
      <BarChart aria-label="Deploys per day, as bars" data={data} x="day" series={series} />
      <DonutChart aria-label="Deploys by day" data={data} category="day" value="deploys" />
      <Sparkline aria-label="Deploys, rising" data={[1, 3, 2, 5]} />
    </main>
  )
}
