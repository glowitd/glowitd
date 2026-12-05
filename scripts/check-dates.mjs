// Unit checks for the date helpers in packages/ui/src/lib/dates.ts: the
// calendar-day strings the date pickers, and DataTable's date filter, rely on.
//
//   node scripts/check-dates.mjs        # fails the process on any wrong answer
//
// Covers a day that does not exist, every built-in preset with weeks starting
// on Sunday and on Monday, month ends, leap days, and formatting in the zones
// furthest ahead of and behind UTC.
//
// Imports the TypeScript source directly, so it needs Node's type stripping
// (Node 22.18+ / 23.6+).

import { deepStrictEqual } from "node:assert/strict"

import {
  DATE_RANGE_PRESETS,
  addDays,
  addMonths,
  formatDate,
  formatDateRange,
  isDateRangePresetId,
  isISODate,
  resolveDateRangePreset,
  todayISO,
  weekStartsOnFor,
} from "../packages/ui/src/lib/dates.ts"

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

// --- isISODate ------------------------------------------------------------
for (const [value, expected] of [
  ["2026-12-05", true],
  ["2026-02-28", true],
  ["2028-02-29", true], // leap year
  ["2000-02-29", true], // divisible by 400
  ["2026-02-29", false], // not a leap year
  ["1900-02-29", false], // divisible by 100, not 400
  ["2026-02-30", false],
  ["2026-04-31", false],
  ["2026-13-01", false],
  ["2026-00-10", false],
  ["2026-2-3", false],
  ["2026-12-05T00:00:00Z", false],
  ["", false],
  [undefined, false],
  [20261205, false],
]) {
  check(`isISODate(${JSON.stringify(value)})`, isISODate(value), expected)
}

check('isDateRangePresetId("last-7-days")', isDateRangePresetId("last-7-days"), true)
check('isDateRangePresetId("last-8-days")', isDateRangePresetId("last-8-days"), false)

// --- presets on Saturday 5 December 2026 ---------------------------------
const today = "2026-12-05"
const PRESETS = {
  // id: [weeks from Sunday, weeks from Monday]; the same unless the week matters.
  today: [["2026-12-05", "2026-12-05"]],
  yesterday: [["2026-12-04", "2026-12-04"]],
  "last-7-days": [["2026-11-29", "2026-12-05"]],
  "last-30-days": [["2026-11-06", "2026-12-05"]],
  "last-90-days": [["2026-09-07", "2026-12-05"]],
  "this-week": [
    ["2026-11-29", "2026-12-05"],
    ["2026-11-30", "2026-12-05"],
  ],
  "last-week": [
    ["2026-11-22", "2026-11-28"],
    ["2026-11-23", "2026-11-29"],
  ],
  "this-month": [["2026-12-01", "2026-12-05"]],
  "last-month": [["2026-11-01", "2026-11-30"]],
  "this-quarter": [["2026-10-01", "2026-12-05"]],
  "this-year": [["2026-01-01", "2026-12-05"]],
  "last-year": [["2025-01-01", "2025-12-31"]],
}
check("every built-in preset is tested", Object.keys(PRESETS), [...DATE_RANGE_PRESETS])
for (const [id, [sunday, monday = sunday]] of Object.entries(PRESETS)) {
  for (const [weekStartsOn, [from, to]] of [
    [0, sunday],
    [1, monday],
  ]) {
    check(`${id}, weekStartsOn ${weekStartsOn}`, resolveDateRangePreset(id, { today, weekStartsOn }), { from, to })
  }
}

// The default week start comes from the locale: Sunday for en-US, Monday for en-GB.
check("this-week, en-US", resolveDateRangePreset("this-week", { today }).from, "2026-11-29")
check("this-week, en-GB", resolveDateRangePreset("this-week", { today, locale: "en-GB" }).from, "2026-11-30")

// Custom presets: a fixed range, and a function of today.
check(
  "custom fixed preset",
  resolveDateRangePreset({ id: "q1", label: "Q1", range: { from: "2026-01-01", to: "2026-03-31" } }, { today }),
  { from: "2026-01-01", to: "2026-03-31" }
)
check(
  "custom function preset",
  resolveDateRangePreset({ id: "next-7", label: "Next 7 days", range: (t) => ({ from: t, to: addDays(t, 6) }) }, { today }),
  { from: "2026-12-05", to: "2026-12-11" }
)

// --- month ends and leap days --------------------------------------------
check("31 January + 1 month", addMonths("2026-01-31", 1), "2026-02-28")
check("31 January + 1 month, leap year", addMonths("2028-01-31", 1), "2028-02-29")
check("31 March - 1 month", addMonths("2026-03-31", -1), "2026-02-28")
check("31 December + 2 months", addMonths("2026-12-31", 2), "2027-02-28")
check("15 January - 13 months", addMonths("2026-01-15", -13), "2024-12-15")
check("28 February + 1 day, leap year", addDays("2028-02-28", 1), "2028-02-29")
check("29 February + 1 day", addDays("2028-02-29", 1), "2028-03-01")
check("28 February + 1 day", addDays("2026-02-28", 1), "2026-03-01")
check("31 December + 1 day", addDays("2026-12-31", 1), "2027-01-01")
check("last-month on 31 March", resolveDateRangePreset("last-month", { today: "2026-03-31" }), {
  from: "2026-02-01",
  to: "2026-02-28",
})
check("last-month on 31 March, leap year", resolveDateRangePreset("last-month", { today: "2028-03-31" }), {
  from: "2028-02-01",
  to: "2028-02-29",
})
check("last-month on 15 January", resolveDateRangePreset("last-month", { today: "2026-01-15" }), {
  from: "2025-12-01",
  to: "2025-12-31",
})
check("last-7-days on 2 March, leap year", resolveDateRangePreset("last-7-days", { today: "2028-03-02" }), {
  from: "2028-02-25",
  to: "2028-03-02",
})
check("this-quarter on 29 February", resolveDateRangePreset("this-quarter", { today: "2028-02-29" }), {
  from: "2028-01-01",
  to: "2028-02-29",
})

// --- today in a time zone ------------------------------------------------
// 10:30 UTC on 5 December is already the 6th in Kiritimati (UTC+14) and still
// the 4th in Pago Pago (UTC−11).
const now = new Date("2026-12-05T10:30:00Z")
check("todayISO in UTC", todayISO({ timeZone: "UTC", now }), "2026-12-05")
check("todayISO in Pacific/Kiritimati", todayISO({ timeZone: "Pacific/Kiritimati", now }), "2026-12-06")
check("todayISO in Pacific/Pago_Pago", todayISO({ timeZone: "Pacific/Pago_Pago", now }), "2026-12-04")

// --- formatting never shifts the day -------------------------------------
// The same answers with the runtime itself in each zone, and with the zone
// passed in `format`, which formatDate ignores.
const zones = { UTC: 0, "Pacific/Kiritimati": -840, "Pacific/Pago_Pago": 660 }
const originalTZ = process.env.TZ
for (const [zone, offset] of Object.entries(zones)) {
  process.env.TZ = zone
  // Proves the runtime really moved zone, so the checks below mean something.
  check(`runtime offset with TZ=${zone}`, now.getTimezoneOffset(), offset)
  check(`formatDate with TZ=${zone}`, formatDate("2026-12-05"), "Dec 5, 2026")
  check(`formatDate en-GB with TZ=${zone}`, formatDate("2026-12-05", { locale: "en-GB" }), "5 Dec 2026")
  check(
    `formatDate full with TZ=${zone}`,
    formatDate("2026-12-05", { format: { dateStyle: "full" } }),
    "Saturday, December 5, 2026"
  )
  check(
    `formatDate with format.timeZone ${zone}`,
    formatDate("2026-12-05", { format: { dateStyle: "medium", timeZone: zone } }),
    "Dec 5, 2026"
  )
  check(`formatDate 1 January with TZ=${zone}`, formatDate("2027-01-01"), "Jan 1, 2027")
  check(
    `formatDateRange with TZ=${zone}`,
    formatDateRange({ from: "2026-12-01", to: "2026-12-07" }, { locale: "en-GB" }).replace(/\s/g, " "),
    "1 – 7 Dec 2026"
  )
}
if (originalTZ === undefined) delete process.env.TZ
else process.env.TZ = originalTZ

check("formatDateRange, one day", formatDateRange({ from: "2026-12-05", to: "2026-12-05" }), "Dec 5, 2026")
check(
  "formatDateRange, across years",
  formatDateRange({ from: "2026-12-29", to: "2027-01-04" }).replace(/\s/g, " "),
  "Dec 29, 2026 – Jan 4, 2027"
)
check("formatDate of a non-date returns it", formatDate("soon"), "soon")

// --- week start by locale --------------------------------------------------
for (const [locale, expected] of [
  ["en-US", 0],
  ["en-GB", 1],
  ["de", 1],
  ["fr-CA", 0],
  ["ar-EG", 6],
  ["he", 0],
]) {
  check(`weekStartsOnFor(${locale})`, weekStartsOnFor(locale), expected)
}

if (failures.length) {
  console.error(`check-dates: ${failures.length} of ${passed + failures.length} checks failed:\n`)
  for (const failure of failures) console.error(`  ${failure}`)
  process.exit(1)
}

console.log(`check-dates: all ${passed} date helper checks pass.`)
