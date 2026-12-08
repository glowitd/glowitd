import type { Meta, StoryObj } from "@storybook/react"

import { Card, CardContent, CardHeader, CardTitle } from "../../src/components/card"
import { AreaChart, BarChart, DonutChart, LineChart } from "../../src/components/chart"
import { DataTable } from "../../src/components/data-table"
import { Sparkline } from "../../src/components/sparkline"
import { Stat } from "../../src/components/stat"
import type { ChartSeries } from "../../src/lib/chart-model"
import type { DataTableColumn } from "../../src/lib/data-table-model"
import {
  DAYS,
  ENVIRONMENTS,
  MONTHS,
  PROJECTS,
  trend,
  type Day,
  type ProjectRegions,
} from "./_charts"

// Chart animations run in JavaScript, which Chromatic does not pause. With
// reduced motion the charts draw in their final state, so a snapshot never
// lands mid-animation.
const meta: Meta = {
  title: "Components/Chart",
  parameters: { chromatic: { prefersReducedMotion: "reduce" } },
}
export default meta
type Story = StoryObj

const FIVE_DAY_SERIES: ChartSeries<Day>[] = [
  { key: "production", label: "Production" },
  { key: "preview", label: "Preview" },
  { key: "development", label: "Development" },
  { key: "scheduled", label: "Scheduled" },
  { key: "rollbacks", label: "Rollbacks" },
]

const FIVE_REGIONS: ChartSeries<ProjectRegions>[] = [
  { key: "europe", label: "Europe" },
  { key: "americas", label: "Americas" },
  { key: "apac", label: "Asia Pacific" },
  { key: "africa", label: "Africa" },
  { key: "other", label: "Other" },
]

/* ---------------------------------------------------------------- line */

/** One series over a date axis. Focus the chart and use the arrow keys to move the tooltip. */
export const LineOneSeries: Story = {
  render: () => (
    <LineChart
      aria-label="Production deploys per day, last 14 days"
      description="Production deploys rose from 30 to 62 a day over the last 14 days."
      data={DAYS}
      x="day"
      xType="date"
      xLabel="Day"
      series={[{ key: "production", label: "Production" }]}
    />
  ),
}

/** Five series: each line has its own colour and dash pattern. Click a legend entry to hide its series. */
export const LineFiveSeries: Story = {
  render: () => (
    <LineChart
      aria-label="Deploys per day by environment, last 14 days"
      data={DAYS}
      x="day"
      xType="date"
      xLabel="Day"
      series={FIVE_DAY_SERIES}
      height={300}
    />
  ),
}

/** `curve="linear"` and `dots`, for a few points that each matter. */
export const LineLinearWithDots: Story = {
  render: () => (
    <LineChart
      aria-label="Monthly churn rate"
      data={MONTHS}
      x="month"
      xType="date"
      xLabel="Month"
      valueType="percent"
      curve="linear"
      dots
      series={[{ key: "churn", label: "Churn" }]}
    />
  ),
}

/* ---------------------------------------------------------------- area */

export const AreaOneSeries: Story = {
  render: () => (
    <AreaChart
      aria-label="Monthly revenue"
      data={MONTHS}
      x="month"
      xType="date"
      xLabel="Month"
      valueType="currency"
      series={[{ key: "revenue", label: "Revenue" }]}
    />
  ),
}

/** `stacked`: parts of a whole over time. */
export const AreaStacked: Story = {
  render: () => (
    <AreaChart
      aria-label="Build minutes by plan, last 6 months"
      data={MONTHS}
      x="month"
      xType="date"
      xLabel="Month"
      stacked
      series={[
        { key: "free", label: "Free" },
        { key: "team", label: "Team" },
        { key: "enterprise", label: "Enterprise" },
      ]}
    />
  ),
}

export const AreaFiveSeries: Story = {
  render: () => (
    <AreaChart
      aria-label="Deploys per day by environment, stacked"
      data={DAYS}
      x="day"
      xType="date"
      xLabel="Day"
      stacked
      series={FIVE_DAY_SERIES}
    />
  ),
}

/* ---------------------------------------------------------------- bar */

/** Currency values: the axis is compact (`$50K`), the tooltip and table in full. */
export const BarOneSeriesCurrency: Story = {
  render: () => (
    <BarChart
      aria-label="Monthly revenue by project"
      data={PROJECTS}
      x="project"
      xLabel="Project"
      valueType="currency"
      series={[{ key: "revenue", label: "Revenue" }]}
    />
  ),
}

export const BarFiveSeries: Story = {
  render: () => (
    <BarChart
      aria-label="Requests per second by project and region"
      data={PROJECTS}
      x="project"
      xLabel="Project"
      series={FIVE_REGIONS}
      height={300}
    />
  ),
}

export const BarStacked: Story = {
  render: () => (
    <BarChart
      aria-label="Requests per second by project, stacked by region"
      data={PROJECTS}
      x="project"
      xLabel="Project"
      stacked
      series={FIVE_REGIONS}
    />
  ),
}

/** `layout="horizontal"`: bars along the x axis, for long category names. */
export const BarHorizontal: Story = {
  render: () => (
    <BarChart
      aria-label="Monthly revenue by project"
      data={PROJECTS}
      x="project"
      xLabel="Project"
      layout="horizontal"
      valueType="currency"
      series={[{ key: "revenue", label: "Revenue" }]}
    />
  ),
}

/** Percent values, on a per-series override: `0.025` is 2.5%. */
export const PercentValues: Story = {
  render: () => (
    <BarChart
      aria-label="Monthly churn rate"
      data={MONTHS}
      x="month"
      xType="date"
      xLabel="Month"
      valueType="percent"
      series={[{ key: "churn", label: "Churn", color: 4, format: { maximumFractionDigits: 1 } }]}
    />
  ),
}

/* ---------------------------------------------------------------- donut */

export const DonutOneSegment: Story = {
  render: () => (
    <div className="max-w-sm">
      <DonutChart
        aria-label="Deploys by environment this month"
        data={ENVIRONMENTS.slice(0, 1)}
        category="environment"
        value="deploys"
        centerLabel={<span className="text-2xl font-semibold tabular-nums">1,290</span>}
      />
    </div>
  ),
}

export const DonutFiveSegments: Story = {
  render: () => (
    <div className="max-w-sm">
      <DonutChart
        aria-label="Deploys by environment this month"
        data={ENVIRONMENTS}
        category="environment"
        value="deploys"
        categoryLabel="Environment"
        valueLabel="Deploys"
        centerLabel={
          <>
            <span className="text-2xl font-semibold tabular-nums">2,285</span>
            <span className="text-xs text-muted-foreground">deploys</span>
          </>
        }
      />
    </div>
  ),
}

/* ---------------------------------------------------------------- states */

/** The legend toggles series. Hiding one keeps every colour where it was; the last one showing cannot be hidden. */
export const LegendToggle: Story = {
  render: () => (
    <LineChart
      aria-label="Deploys per day by environment"
      data={DAYS}
      x="day"
      xType="date"
      series={FIVE_DAY_SERIES.slice(0, 3)}
    />
  ),
}

export const Loading: Story = {
  render: () => (
    <LineChart
      aria-label="Deploys per day"
      loading
      data={[]}
      x="day"
      series={[{ key: "production", label: "Production" }]}
    />
  ),
}

export const Empty: Story = {
  render: () => (
    <BarChart
      aria-label="Deploys per day"
      data={[] as Day[]}
      x="day"
      emptyText="No deploys in this period"
      series={[{ key: "production", label: "Production" }]}
    />
  ),
}

/** `table="toggle"`: a "Show as table" button under the chart shows the data it plots. */
export const TableToggle: Story = {
  render: () => (
    <BarChart
      aria-label="Build minutes by plan"
      data={MONTHS}
      x="month"
      xType="date"
      xLabel="Month"
      table="toggle"
      series={[
        { key: "free", label: "Free" },
        { key: "team", label: "Team" },
        { key: "enterprise", label: "Enterprise" },
      ]}
    />
  ),
}

/** In a `Card`, at a phone's width the axis drops ticks rather than overlapping them. */
export const InACard: Story = {
  render: () => (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Deploys</CardTitle>
      </CardHeader>
      <CardContent>
        <AreaChart
          aria-label="Deploys per day, last 14 days"
          data={DAYS}
          x="day"
          xType="date"
          series={[
            { key: "production", label: "Production" },
            { key: "preview", label: "Preview" },
          ]}
        />
      </CardContent>
    </Card>
  ),
}

/* ---------------------------------------------------------------- sparkline */

/** `Sparkline` alone: a server-rendered SVG path in `currentColor`. */
export const SparklineAlone: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-8">
      <Sparkline aria-label="Deploys over the last 14 days, rising" data={trend(14, 12, 2)} />
      <Sparkline
        aria-label="Error rate over the last 14 days, falling"
        data={trend(14, 40, -2, 3)}
        className="text-destructive"
      />
      <Sparkline
        aria-label="Requests over the last 14 days, rising"
        variant="area"
        data={trend(14, 100, 6, 2)}
        width={160}
        height={40}
        className="text-brand"
      />
      <Sparkline
        aria-label="Queue depth, flat"
        data={[4, 4, 4, 4]}
        className="text-muted-foreground"
      />
    </div>
  ),
}

/** `Stat` with `sparkline`: coloured by the trend's meaning, muted with no trend. */
export const SparklineInStat: Story = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-3">
      <Stat
        label="Deployments today"
        value="1,284"
        trend={{ direction: "up", value: "+8.2%" }}
        sparkline={trend(14, 900, 28)}
      />
      <Stat
        label="p95 latency"
        value="212 ms"
        trend={{ direction: "up", value: "+14 ms", inverted: true }}
        sparkline={trend(14, 180, 2.5, 2)}
      />
      <Stat label="Building now" value="37" sparkline={trend(14, 30, 0.6, 4)} />
    </div>
  ),
}

type ProjectTrend = { project: string; deploys: number; history: number[] }

const PROJECT_TRENDS: ProjectTrend[] = PROJECTS.map((p, i) => ({
  project: p.project,
  deploys: p.europe + p.americas,
  history: trend(14, 10 + i * 4, i % 2 ? -0.8 : 1.2, i),
}))

const TREND_COLUMNS: DataTableColumn<ProjectTrend>[] = [
  { id: "project", header: "Project", width: 200 },
  { id: "deploys", header: "Deploys", type: "number" },
  {
    id: "history",
    header: "Last 14 days",
    width: 140,
    sortable: false,
    cell: ({ row }) => (
      <Sparkline
        aria-label={`${row.project}: deploys over the last 14 days`}
        data={row.history}
        className="text-brand"
      />
    ),
  },
]

/** `Sparkline` in a `DataTable` cell. */
export const SparklineInDataTable: Story = {
  render: () => (
    <DataTable
      mode="client"
      aria-label="Projects"
      columns={TREND_COLUMNS}
      rows={PROJECT_TRENDS}
      rowId="project"
    />
  ),
}
