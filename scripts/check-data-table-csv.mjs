// Unit checks for DataTable's CSV export and saved views:
// `toDataTableCsv` in packages/ui/src/lib/data-table-csv.ts formats, orders,
// quotes and escapes as documented, and `sameView` and `refreshPresets` in
// packages/ui/src/lib/data-table-view.ts compare and reopen views.
//
//   node scripts/check-data-table-csv.mjs   # fails the process on any wrong answer
//
// Imports the TypeScript source directly, so it needs Node's type stripping
// (Node 22.18+ / 23.6+). The source imports its siblings without an
// extension, as a bundler resolves them, so a resolve hook adds `.ts`.

import { deepStrictEqual } from "node:assert/strict"
import { register } from "node:module"

register(
  "data:text/javascript," +
    encodeURIComponent(`
      export async function resolve(specifier, context, next) {
        if (specifier.startsWith(".") && !/\\.[cm]?[jt]sx?$/.test(specifier)) {
          return next(specifier + ".ts", context)
        }
        return next(specifier, context)
      }
    `)
)

const { toDataTableCsv, csvFilename } = await import("../packages/ui/src/lib/data-table-csv.ts")
const { sameView, refreshPresets } = await import("../packages/ui/src/lib/data-table-view.ts")
const { DEFAULT_DATA_TABLE_LAYOUT } = await import("../packages/ui/src/lib/data-table-layout.ts")

let passed = 0
const failures = []

function check(name, actual, expected) {
  try {
    deepStrictEqual(actual, expected)
    passed++
  } catch {
    failures.push(`${name}\n      expected ${JSON.stringify(expected)}\n      got      ${JSON.stringify(actual)}`)
  }
}

const BOM = "﻿"
const columns = [
  { id: "name", header: "Name" },
  {
    id: "status",
    header: "Status",
    type: "status",
    options: [{ value: "failed", label: "Failed", variant: "destructive" }],
  },
  { id: "cost", header: "Cost", type: "currency" },
  { id: "change", header: "Change", type: "number" },
  { id: "share", header: "Share", type: "percent" },
  { id: "created", header: "Created", type: "datetime" },
  { id: "day", header: "Day", type: "date" },
  { id: "prod", header: "Production", type: "boolean" },
  { id: "author", header: "Author", type: "user" },
  { id: "secret", header: "Secret", exportable: false },
  { id: "link", header: "Link", exportValue: ({ row }) => `https://example.com/${row.name}` },
]
const row = {
  name: "web",
  status: "failed",
  cost: 1240,
  change: -12.5,
  share: 0.25,
  created: "2026-12-05T17:58:00Z",
  day: "2026-12-05",
  prod: true,
  author: { name: "Sam Rivera" },
  secret: "x",
}

const lines = (csv) => csv.replace(BOM, "").split("\r\n")

const csv = toDataTableCsv([row], columns)
check("starts with a byte-order mark", csv.startsWith(BOM), true)
check("ends with CRLF", csv.endsWith("\r\n"), true)
check("header, exportable: false left out", lines(csv)[0], "Name,Status,Cost,Change,Share,Created,Day,Production,Author,Link")
check(
  "values as the cells show them",
  lines(csv)[1],
  'web,Failed,"$1,240.00",-12.5,25%,"Dec 5, 2026, 5:58 PM","Dec 5, 2026",Yes,Sam Rivera,https://example.com/web'
)
check("no byte-order mark when asked", toDataTableCsv([], columns.slice(0, 1), { bom: false }), "Name\r\n")
check(
  "columnIds pick and order, unknown ids skipped",
  lines(toDataTableCsv([row], columns, { columnIds: ["status", "nope", "name", "secret"] })).slice(0, 2),
  ["Status,Name", "Failed,web"]
)
check(
  "locale, zone and labels",
  lines(
    toDataTableCsv([row], columns, {
      columnIds: ["created", "prod"],
      locale: "de-DE",
      timeZone: "Europe/Berlin",
      labels: { yes: "Ja" },
    })
  )[1],
  '"05.12.2026, 18:58",Ja'
)

const text = (value) => lines(toDataTableCsv([{ name: value }], [{ id: "name", header: "Name" }], { bom: false }))[1]
check("quotes a comma", text("a,b"), '"a,b"')
check("doubles quotes", text('say "hi"'), '"say ""hi"""')
check("quotes a line break", text("a\nb"), '"a\nb"')
check("escapes =", text("=1+2"), `"'=1+2"`)
check("escapes +", text("+1"), `"'+1"`)
check("escapes -", text("-1+cmd|' /C calc'!A0"), `"'-1+cmd|' /C calc'!A0"`)
check("escapes @", text("@SUM(A1)"), `"'@SUM(A1)"`)
check("escapes a tab", text("\t=1"), `"'\t=1"`)
check("escapes a carriage return", text("\r=1"), `"'\r=1"`)
check("escapes and quotes", text('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`)
check("leaves a plain value", text("plain"), "plain")
check("empty is empty", text(null), "")
check(
  "a negative number stays a number",
  lines(toDataTableCsv([{ n: -3 }], [{ id: "n", header: "N", type: "number" }], { bom: false }))[1],
  "-3"
)
check(
  "a text column holding a number is still escaped",
  lines(toDataTableCsv([{ n: "-3" }], [{ id: "n", header: "N" }], { bom: false }))[1],
  `"'-3"`
)
check("escapes a header", lines(toDataTableCsv([], [{ id: "a", header: "=A" }], { bom: false }))[0], `"'=A"`)
check(
  "exportValue is escaped too",
  lines(toDataTableCsv([{}], [{ id: "a", header: "A", exportValue: () => "=1" }], { bom: false }))[1],
  `"'=1"`
)

check("file name", csvFilename("Deployments", "2026-12-05"), "deployments-2026-12-05.csv")
check("file name, accents and spaces", csvFilename("Déploiements récents", "2026-12-05"), "deploiements-recents-2026-12-05.csv")
check("file name, no label", csvFilename(undefined, "2026-12-05"), "export-2026-12-05.csv")

/* ----- views */
const viewColumns = [{ id: "name" }, { id: "status" }, { id: "size" }]
const base = { layout: DEFAULT_DATA_TABLE_LAYOUT, sort: [], filters: [], q: "", grouping: [] }
check("same view", sameView(base, { ...base }, viewColumns), true)
check(
  "order written out equals the default order",
  sameView(base, { ...base, layout: { ...DEFAULT_DATA_TABLE_LAYOUT, order: ["name", "status", "size"] } }, viewColumns),
  true
)
check(
  "hidden in another order",
  sameView(
    { ...base, layout: { ...DEFAULT_DATA_TABLE_LAYOUT, hidden: ["a", "b"] } },
    { ...base, layout: { ...DEFAULT_DATA_TABLE_LAYOUT, hidden: ["b", "a"] } },
    viewColumns
  ),
  true
)
check("a different sort", sameView(base, { ...base, sort: [{ column: "name", direction: "asc" }] }, viewColumns), false)
check("a different grouping", sameView(base, { ...base, grouping: ["status"] }, viewColumns), false)
check("a different density", sameView(base, { ...base, layout: { ...DEFAULT_DATA_TABLE_LAYOUT, density: "compact" } }, viewColumns), false)
const preset = (from, to) => ({
  column: "created",
  type: "date",
  operator: "between",
  preset: "last-7-days",
  value: { from, to },
})
check(
  "a preset compares by id",
  sameView(
    { ...base, filters: [preset("2026-11-01", "2026-11-07")] },
    { ...base, filters: [preset("2026-12-01", "2026-12-07")] },
    viewColumns
  ),
  true
)

const refreshed = refreshPresets([preset("2020-01-01", "2020-01-07")], [], "UTC")[0]
check("a preset resolves again for today", refreshed.value.to !== "2020-01-07" && refreshed.preset === "last-7-days", true)
const custom = { id: "q1", label: "Q1", range: { from: "2026-01-01", to: "2026-03-31" } }
check(
  "a field's own preset resolves",
  refreshPresets([{ ...preset("2020-01-01", "2020-01-07"), preset: "q1" }], [{ id: "created", label: "Created", type: "date", presets: [custom] }], "UTC")[0].value,
  { from: "2026-01-01", to: "2026-03-31" }
)
check(
  "an unknown preset keeps its days",
  refreshPresets([{ ...preset("2020-01-01", "2020-01-07"), preset: "gone" }], [], "UTC")[0].value,
  { from: "2020-01-01", to: "2020-01-07" }
)

if (failures.length) {
  console.error(`${failures.length} of ${passed + failures.length} DataTable CSV and view checks failed:\n`)
  for (const failure of failures) console.error(`  - ${failure}\n`)
  process.exit(1)
}
console.log(`All ${passed} DataTable CSV and view checks pass.`)
