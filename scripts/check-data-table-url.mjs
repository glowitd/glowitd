// Unit checks for DataTable's URL state in packages/ui/src/lib/data-table-config.ts:
// `parseDataTableSearchParams` reads what `toDataTableSearchParams` writes,
// drops what it cannot read, and resolves date presets in the zone it is given.
//
//   node scripts/check-data-table-url.mjs   # fails the process on any wrong answer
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

const { defineDataTable, filterFieldsFor, parseDataTableSearchParams, toDataTableSearchParams } = await import(
  "../packages/ui/src/lib/data-table-config.ts"
)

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

const config = defineDataTable({
  columns: [
    { id: "name", header: "Name", searchable: true },
    {
      id: "status",
      header: "Status",
      type: "status",
      options: [
        { value: "ready", label: "Ready" },
        { value: "failed", label: "Failed" },
      ],
    },
    { id: "size", header: "Size", type: "number" },
    { id: "created", header: "Created", type: "datetime" },
    { id: "production", header: "Production", type: "boolean" },
    { id: "author", header: "Author", type: "user", sortable: false },
    { id: "notes", header: "Notes", filter: false },
  ],
  extraFilterFields: [{ id: "owner", label: "Owner", type: "enum" }],
  defaults: { sort: [{ column: "created", direction: "desc" }], pageSize: 20 },
})

const parse = (query, options) =>
  parseDataTableSearchParams(config, new URLSearchParams(query), { today: "2026-12-07", ...options })
const write = (state) => toDataTableSearchParams(config, state).toString()
const DEFAULTS = { sort: [{ column: "created", direction: "desc" }], filters: [], q: "", page: 1, pageSize: 20 }

// --- config -----------------------------------------------------------------
check("pageSizes gains the default", config.pageSizes, [10, 20, 25, 50, 100])
check(
  "filter fields",
  config.filterFields.map((field) => [field.id, field.type]),
  [
    ["name", "text"],
    ["status", "enum"],
    ["size", "number"],
    ["created", "date"],
    ["production", "boolean"],
    ["author", "text"],
    ["owner", "enum"],
  ]
)
check("status field keeps its options", config.filterFields[1].options.length, 2)
check(
  "an extra field replaces a column's",
  filterFieldsFor({
    columns: [{ id: "status", header: "Status", type: "status" }],
    extraFilterFields: [{ id: "status", label: "State", type: "text" }],
  }),
  [{ id: "status", label: "State", type: "text" }]
)
check(
  "a column's filter object",
  filterFieldsFor({ columns: [{ id: "size", header: "Size", type: "number", filter: { label: "Bytes" } }] }),
  [{ id: "size", label: "Bytes", type: "number" }]
)

// --- parse ------------------------------------------------------------------
check("empty URL is the defaults", parse(""), DEFAULTS)
check("q, page and pageSize", parse("q=api&page=3&pageSize=50"), { ...DEFAULTS, q: "api", page: 3, pageSize: 50 })
check("pageSize outside pageSizes is dropped", parse("pageSize=33").pageSize, 20)
check("page 0, -1, 1.5 and x are dropped", ["0", "-1", "1.5", "x"].map((p) => parse(`page=${p}`).page), [1, 1, 1, 1])
check("sort", parse("sort=size.asc,name.desc").sort, [
  { column: "size", direction: "asc" },
  { column: "name", direction: "desc" },
])
check("empty sort clears the default", parse("sort=").sort, [])
check("sort drops unknown, unsortable, repeated and bad directions", parse("sort=nope.asc,author.asc,size.up,size.desc,size.asc").sort, [
  { column: "size", direction: "desc" },
])
check("text filter", parse("f.name.contains=api").filters, [
  { column: "name", type: "text", operator: "contains", value: "api" },
])
check("text is-empty", parse("f.name.is-empty=").filters, [{ column: "name", type: "text", operator: "is-empty" }])
check("empty text value is dropped", parse("f.name.contains=").filters, [])
check("enum repeated keys, unknown options dropped", parse("f.status.any-of=failed&f.status.any-of=ready&f.status.any-of=nope").filters, [
  { column: "status", type: "enum", operator: "any-of", value: ["failed", "ready"] },
])
check("enum with only unknown options is dropped", parse("f.status.any-of=nope").filters, [])
check("enum without options keeps any value", parse("f.owner.none-of=me").filters, [
  { column: "owner", type: "enum", operator: "none-of", value: ["me"] },
])
check("number", parse("f.size.gt=10.5").filters, [{ column: "size", type: "number", operator: "gt", value: 10.5 }])
check("number between, reversed ends swapped", parse("f.size.between=200..-5").filters, [
  { column: "size", type: "number", operator: "between", value: [-5, 200] },
])
check("bad numbers are dropped", ["f.size.eq=", "f.size.eq=abc", "f.size.eq=Infinity", "f.size.between=1", "f.size.between=..2"].map((q) => parse(q).filters), [[], [], [], [], []])
check("boolean", parse("f.production.is=false").filters, [
  { column: "production", type: "boolean", operator: "is", value: false },
])
check("boolean other text dropped", parse("f.production.is=yes").filters, [])
check("date after", parse("f.created.after=2026-01-31").filters, [
  { column: "created", type: "date", operator: "after", value: "2026-01-31" },
])
check("date that does not exist dropped", parse("f.created.before=2026-02-30").filters, [])
check("date between", parse("f.created.between=2026-02-01..2026-01-01").filters, [
  { column: "created", type: "date", operator: "between", value: { from: "2026-01-01", to: "2026-02-01" } },
])
check("date preset resolved", parse("f.created.between=last-7-days").filters, [
  {
    column: "created",
    type: "date",
    operator: "between",
    preset: "last-7-days",
    value: { from: "2026-12-01", to: "2026-12-07" },
  },
])
check("unknown preset dropped", parse("f.created.between=last-2-days").filters, [])
check(
  "preset resolves in the zone given",
  parseDataTableSearchParams(config, new URLSearchParams("f.created.between=today"), {
    timeZone: "Pacific/Kiritimati",
  }).filters.length,
  1
)
check("unknown column, filter: false column and unknown operator dropped", parse("f.nope.is=1&f.notes.contains=a&f.name.gt=3").filters, [])
check("filters keep URL order", parse("f.size.lt=5&f.name.is=web").filters.map((f) => f.column), ["size", "name"])
check("a record, as a page receives it", parseDataTableSearchParams(config, { q: "x", "f.status.any-of": ["ready", "failed"], page: undefined }), {
  ...DEFAULTS,
  q: "x",
  filters: [{ column: "status", type: "enum", operator: "any-of", value: ["ready", "failed"] }],
})

// --- write ------------------------------------------------------------------
check("defaults write nothing", write(DEFAULTS), "")
check("cleared default sort writes sort=", write({ ...DEFAULTS, sort: [] }), "sort=")
const full = {
  sort: [{ column: "size", direction: "asc" }],
  q: "web app",
  page: 2,
  pageSize: 50,
  filters: [
    { column: "status", type: "enum", operator: "any-of", value: ["ready", "failed"] },
    { column: "size", type: "number", operator: "between", value: [1, 2.5] },
    { column: "created", type: "date", operator: "between", value: { from: "2026-12-01", to: "2026-12-07" }, preset: "last-7-days" },
    { column: "name", type: "text", operator: "is-empty" },
    { column: "production", type: "boolean", operator: "is", value: true },
  ],
}
check(
  "everything",
  write(full),
  "q=web+app&sort=size.asc&page=2&pageSize=50&f.status.any-of=ready&f.status.any-of=failed&f.size.between=1..2.5&f.created.between=last-7-days&f.name.is-empty=&f.production.is=true"
)
check("round trip", parse(write(full)), full)
check(
  "other keys survive",
  toDataTableSearchParams(config, { ...DEFAULTS, q: "a" }, new URLSearchParams("tab=all&q=old&f.size.eq=1")).toString(),
  "tab=all&q=a"
)

const prefixed = defineDataTable({ columns: [{ id: "name", header: "Name" }], prefix: "builds" })
check(
  "prefix",
  toDataTableSearchParams(prefixed, { ...prefixed.defaults, q: "x", page: 2 }, new URLSearchParams("q=keep")).toString(),
  "q=keep&builds.q=x&builds.page=2"
)
check("prefix parse", parseDataTableSearchParams(prefixed, new URLSearchParams("q=no&builds.q=yes")).q, "yes")

if (failures.length) {
  console.error(`${failures.length} of ${passed + failures.length} DataTable URL checks failed:\n`)
  for (const failure of failures) console.error(`  - ${failure}\n`)
  process.exit(1)
}
console.log(`All ${passed} DataTable URL checks pass.`)
