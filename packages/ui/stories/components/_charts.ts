// Deterministic chart fixtures, shared by the chart stories and the dashboard
// pattern. No randomness, so Chromatic snapshots stay stable.

export type Day = {
  day: string
  production: number
  preview: number
  development: number
  rollbacks: number
  scheduled: number
}

/** 14 days of deploys, 2026-11-22 to 2026-12-05. */
export const DAYS: Day[] = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 10, 22 + i))
  const wave = Math.round(Math.sin(i / 2) * 6)
  return {
    day: date.toISOString().slice(0, 10),
    production: 30 + i * 2 + wave,
    preview: 62 + i * 3 - wave * 2,
    development: 22 + ((i * 7) % 11),
    rollbacks: 2 + ((i * 5) % 4),
    scheduled: 12 + ((i * 3) % 7),
  }
})

export type Month = {
  month: string
  free: number
  team: number
  enterprise: number
  revenue: number
  churn: number
}

export const MONTHS: Month[] = [
  { month: "2026-07-01", free: 1200, team: 3400, enterprise: 5200, revenue: 182400, churn: 0.031 },
  { month: "2026-08-01", free: 1350, team: 3610, enterprise: 5480, revenue: 191250, churn: 0.028 },
  { month: "2026-09-01", free: 1290, team: 3900, enterprise: 5900, revenue: 203900, churn: 0.026 },
  { month: "2026-10-01", free: 1480, team: 4120, enterprise: 6230, revenue: 214700, churn: 0.024 },
  { month: "2026-11-01", free: 1610, team: 4480, enterprise: 6610, revenue: 231050, churn: 0.025 },
  { month: "2026-12-01", free: 1700, team: 4750, enterprise: 7020, revenue: 247800, churn: 0.021 },
]

export type ProjectRegions = {
  project: string
  europe: number
  americas: number
  apac: number
  africa: number
  other: number
  revenue: number
}

export const PROJECTS: ProjectRegions[] = [
  {
    project: "checkout-service",
    europe: 120,
    americas: 98,
    apac: 44,
    africa: 12,
    other: 6,
    revenue: 48200,
  },
  {
    project: "web-storefront",
    europe: 210,
    americas: 260,
    apac: 90,
    africa: 18,
    other: 9,
    revenue: 61900,
  },
  {
    project: "search-api",
    europe: 80,
    americas: 72,
    apac: 61,
    africa: 9,
    other: 4,
    revenue: 30400,
  },
  { project: "billing", europe: 44, americas: 51, apac: 20, africa: 6, other: 2, revenue: 18750 },
  {
    project: "image-worker",
    europe: 33,
    americas: 40,
    apac: 38,
    africa: 4,
    other: 3,
    revenue: 9120,
  },
]

export const ENVIRONMENTS = [
  { environment: "Preview", deploys: 1290 },
  { environment: "Production", deploys: 412 },
  { environment: "Development", deploys: 318 },
  { environment: "Staging", deploys: 204 },
  { environment: "Other", deploys: 61 },
]

/** A trend of `n` values, rising or falling, with a little noise. */
export function trend(n: number, start: number, step: number, seed = 1): number[] {
  return Array.from({ length: n }, (_, i) =>
    Math.round(start + i * step + Math.sin(i * 1.7 + seed) * Math.abs(step) * 2.5),
  )
}
