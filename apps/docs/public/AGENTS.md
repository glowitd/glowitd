# Glow — instructions for coding agents

Glow (`@glowitd/ui`) is an open-source design system for Next.js App Router apps. Read this
before writing any UI in an app that uses it.

This file ships inside the package, so in an app it is at
`node_modules/@glowitd/ui/AGENTS.md` and always matches the installed version. Relative
links below resolve inside the package.

If you follow the five rules in **The contract** below, the result will be visually correct
in light and dark mode, accessible, and consistent with every other Glow app — without you
making a single design decision.

---

## The contract

### 1. Import from `@glowitd/ui`. Only from `@glowitd/ui`.

```tsx
import { Button, Card, CardContent, PageHeader, toast } from "@glowitd/ui"
```

Every component, hook and helper comes from the root. The complete set of entry points:

| Import | What it is |
| --- | --- |
| `@glowitd/ui` | Everything: components, blocks, hooks, `toast`, theming, token helpers |
| `@glowitd/ui/styles.css` | The token layer, with Tailwind. Every app imports it, once (see setup) |
| `@glowitd/ui/fumadocs.css` | Fumadocs theme bridge (see Documentation sites) |
| `@glowitd/ui/prose.css` | Tailwind Typography + the Glow prose theme, for apps without Fumadocs |
| `@glowitd/ui/prose-theme.css` | The `.prose-glow` theme alone; `fumadocs.css` and `prose.css` already include it |
| `@glowitd/ui/tokens` | `palette`, `getToken`, `chartColors`, `tokenVar` — the same names the root exports. Import them from the root |

Any other `@glowitd/ui/…` path fails to resolve.

Do **not** install or import `@radix-ui/*`, `sonner`, `cmdk`, `class-variance-authority`,
`lucide-react` wrappers, `next-themes`, `@daypicker/react`, `react-day-picker`,
`date-fns`, `@tanstack/react-table`, `@tanstack/react-virtual`, `@dnd-kit/*`, `recharts`, `input-otp`, `uqr` or `@internationalized/number` directly. Glow already owns them, and its exports never expose their types, so
it can replace one without breaking your app. (Import icons from `lucide-react` directly —
that one is expected.)

The full list of exported names is in [`COMPONENTS.md`](./COMPONENTS.md) — generated,
always current.

### 2. Never write a raw colour.

No hex. No `rgb()`. No `bg-zinc-800`, `text-gray-500`, `border-slate-200`. Not even in
inline styles.

Use a semantic token utility. Each one re-points itself between light and dark, which is
why rule 3 works:

| Need | Use |
| --- | --- |
| Page background | `bg-background` |
| Default text | `text-foreground` |
| Secondary text | `text-muted-foreground` |
| A card or panel | `bg-card text-card-foreground` |
| Brand action (button, chip) | `bg-primary text-primary-foreground` |
| Brand as **ink** (link, icon, eyebrow) | `text-brand` |
| Quiet action | `bg-secondary text-secondary-foreground` |
| Hover / highlight tint | `bg-accent text-accent-foreground` |
| Subdued surface | `bg-muted text-muted-foreground` |
| Danger | `bg-destructive text-destructive-foreground` or `text-destructive` |
| Success | `bg-success text-success-foreground` or `text-success` |
| Warning | `bg-warning text-warning-foreground` or `text-warning` |
| Info | `bg-info text-info-foreground` or `text-info` |
| Hairline | `border-border` |
| Field boundary | `border-input` |
| Focus ring | `ring-ring` |
| Elevation | `bg-surface`, `bg-surface-raised`, `bg-surface-sunken` |
| Chart series | Glow's charts colour themselves. Otherwise `fill-chart-1`, `fill-chart-2`, `fill-chart-3`, `fill-chart-4`, `fill-chart-5` (or `bg-`, `stroke-`, `text-`); `chartColors()` for a canvas chart library |

A field you build yourself takes the same surface as `Input`: `bg-field`,
`hover:bg-field-hover` and `aria-invalid:ring-field-invalid`, beside `border-input`. A field
is clear in light mode and tinted in dark mode, so these tokens replace the `dark:` variants
the field would otherwise need. An outline control takes `bg-control`,
`hover:bg-control-hover` and `border-control-border`, as `Button variant="outline"` does.

`primary` is the lime, used as a **surface** with a near-black label in both themes.
`brand` is the same brand identity used as **ink** — dark lime in light mode, bright lime in
dark mode — because lime text on white is unreadable. If you are colouring text or an icon
with the brand, it is `text-brand`, never `text-primary`.

### 3. Never write a `dark:` variant.

If you have obeyed rule 2, dark mode is already correct. A `dark:` class is a signal that
you reached for a raw colour. The only legitimate use is when dark mode should do something
genuinely *different* (e.g. swap an image), which is rare.

### 4. Compose. Do not fork.

- Adjust layout with `className` — it is merged safely, and your classes win.
- Change the rendered element with `asChild`:
  `<Button asChild><Link href="/x">Go</Link></Button>`
- Need a variation? Check the component's `variant` and `size` props first.

Only copy a component's source into an app when you must change its *behaviour*. Use
`npx shadcn@latest add <registry-url>/r/<name>.json` to do that properly (see below), so the
copy still tracks Glow's tokens.

### 5. Start every page with `PageHeader`.

```tsx
<PageHeader
  eyebrow="Workspace"
  title="Projects"
  description="Everything your team has deployed."
  actions={<Button size="sm"><PlusIcon /> New project</Button>}
/>
```

Its title is the page's `h1`. A view nested under another `h1` (a settings tab, a sheet)
passes `as="h2"`, so the page keeps one `h1`.

The pages of a signed-in app sit inside `AppShell`, set up once in a layout (see
**App shell** below). The shell draws the navigation and the `<main>`; `PageHeader` opens
what goes in it.

---

## Setting up a new app

Glow needs Tailwind CSS 4.1 or later, because the data table uses its `pointer-coarse:`
variant. Tailwind runs in the app's PostCSS pipeline. Five steps.

**1. Install.** `tailwindcss` is a peer dependency; `@tailwindcss/postcss` is the plugin that
runs it. Install `lucide-react` too: the app imports icons from it, and under pnpm Glow's own
copy is not importable from the app.

```bash
pnpm add @glowitd/ui lucide-react
pnpm add -D tailwindcss @tailwindcss/postcss
```

**2. PostCSS.** Without this file the app builds but renders unstyled.

```js
// postcss.config.mjs
export default {
  plugins: { "@tailwindcss/postcss": {} },
}
```

**3. Next config.** `@glowitd/ui` ships TypeScript source, so Next compiles it.

```ts
// next.config.ts
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@glowitd/ui"],
  experimental: { optimizePackageImports: ["@glowitd/ui", "lucide-react"] },
}

export default nextConfig
```

Keep the options `create-next-app` wrote, `cacheComponents: true` included: Glow builds with
Cache Components on, and a page that reads `searchParams`, `cookies()` or `headers()` does
it inside a `<Suspense>` boundary, as the server-mode list page under **Recipes** does.
The one exception is a `turbopack.rules` entry for `@tailwindcss/turbopack`, which
`create-next-app` writes when you answer yes to Tailwind: delete it, because
`postcss.config.mjs` (step 2) runs Tailwind.

**4. One stylesheet.** Replace the whole of `app/globals.css`:

```css
/* app/globals.css */
@import "@glowitd/ui/styles.css";
```

`styles.css` starts with `@import "tailwindcss"` and registers an `@source` for Glow's own
components, so this one line brings in Tailwind, the tokens, and every utility Glow uses.
Tailwind finds your app's files by itself. Delete what `create-next-app` put in
`globals.css`: its `--background`, `--foreground` and `body` rules override Glow's tokens, so
dark mode stops changing the page, and a second `@import "tailwindcss";` emits Tailwind's
base styles twice.

`app/globals.css` is the app's single CSS entry: each CSS file a component imports is a
separate Tailwind build, so put the app's own `@import`, `@source`, `@theme` and `@plugin`
lines here, after the Glow import.

**5. Root layout.**

```tsx
// app/layout.tsx
import { Inter, JetBrains_Mono } from "next/font/google"
import { GlowProvider } from "@glowitd/ui"
import "./globals.css"

const sans = Inter({ subsets: ["latin"], variable: "--font-glow-sans", display: "swap" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-glow-mono", display: "swap" })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body>
        <GlowProvider>{children}</GlowProvider>
      </body>
    </html>
  )
}
```

`suppressHydrationWarning` on `<html>` is required — the theme script writes a class there
before React hydrates. `GlowProvider` supplies theme switching, tooltip context and the
toast portal; do not add `TooltipProvider` or `<Toaster />` yourself.

Fonts are optional. If you skip `next/font`, Glow falls back to system sans and mono stacks.

---

## Recipes

**Theme switcher** — `<ThemeToggle />`. Reading the theme in code: `const { resolvedTheme } = useTheme()`.

**Toasts** — `import { toast } from "@glowitd/ui"`, then `toast.success("Deployed")`.
Also `toast.error`, `toast.warning`, `toast.promise`.

**Forms** — react-hook-form + zod, wired through `Form` / `FormField` / `FormItem` /
`FormLabel` / `FormControl` / `FormMessage`. The complete canonical example is
[`stories/patterns/form.stories.tsx`](https://github.com/glowitd/glowitd/blob/main/packages/ui/stories/patterns/form.stories.tsx)
in the Glow repo. Copy it. A form that posts to a Server Action with `useActionState`, and
has no react-hook-form, wires each field with `Field` / `FieldLabel` / `FieldControl` /
`FieldDescription` / `FieldError` instead: the same layout and the same `id`,
`aria-describedby` and `aria-invalid` wiring, with no form library. `FieldError` renders
nothing until it has content, so pass it `state.errors?.name` and leave it in place. For an
icon, a prefix such as `https://`, a unit or a button inside an input's border, use
`InputGroup` with `InputGroupInput`, `InputGroupAddon` and `InputGroupButton`, rather than
positioning them over an `Input`: the group draws the border, focus ring and error state
around the addons too. For a search box, use `SearchInput`. For a number, use `NumberInput`, never
`<input type="number">`, which changes on the mouse wheel and refuses a decimal comma: its
value is a `number | null`, it shows and reads numbers in `locale` (`valueType="currency"`
or `"percent"` too), and with `name` a hidden input posts the plain number. For a one-time code (an authenticator app's 6 digits, an
emailed code), use `InputOTP`: one real input with `autoComplete="one-time-code"`, so
paste and SMS autofill work, and `onComplete` fires when the last slot fills. For one choice
from a short list, use `Select`. Past about 15
options, or when they load from a server, use `Combobox`: it adds a search box, and
`multiple` picks several. Inside `FormControl`, pass it `field.value` and `field.onChange`.
For free text that is a list (email addresses to invite, labels, keywords), use `TagInput`,
whose value is a `string[]`: Enter, a comma or leaving the field adds a tag, pasted text
splits on commas, semicolons and new lines, and `transform`, `validate` and `maxTags`
check each tag. Use `Combobox` with `multiple` instead when every value must come from a
known list; `TagInput`'s `suggestions` only help, and free text is always accepted. With
`name`, it posts one hidden input per tag, read with `formData.getAll(name)`.
For a date, use `DatePicker`, and for a period, `DateRangePicker` with `presets`; never
`<input type="date">`, which cannot be themed and differs in every browser. Both work
inside `FormControl` and `FieldControl` as `Combobox` does. Their values are
`"YYYY-MM-DD"` strings, never `Date`s, because a day has no time zone: a range is
`{ from, to }`, and `name="created"` posts `createdFrom` and `createdTo`. Check a value
from a form or a URL with `isISODate`, and show one with `formatDate` or
`formatDateRange`. For a month grid with no field, use `Calendar`; inside a popover you
already own, such as a filter's, use `DateRangePickerPanel`.

For files (attachments, a CSV import, an avatar), use `FileUpload`: `variant="dropzone"`
(default), `"button"` or `"avatar"`. **Glow never uploads.** It calls your
`onUpload(file, { onProgress, signal })` once per accepted file: send the file, report
progress with a fraction from 0 to 1, stop when `signal` aborts, and throw on failure, and
the message shows on the file with Retry. Resolve with `{ id?, url? }`; `name` then posts
one hidden input per finished file holding its `id` (or `url`), not the bytes. For a large
file, presign a URL in a Server Action and send it with `uploadWithProgress(url, file,
{ onProgress, signal })`, which uses `XMLHttpRequest` because `fetch` cannot report upload
progress. A Server Action can take a small file itself, but reports no progress and refuses
a body over 1 MB unless `experimental.serverActions.bodySizeLimit` is raised; return
`{ error }` from it and throw that in `onUpload`, because Next replaces a thrown message in
production. `accept`, `maxSize` and `maxFiles` refuse files before `onUpload` runs, so check
them again on the server. Its strings are in `labels`, with `FILE_UPLOAD_LABELS` the
defaults.

**Multi-step flows** — onboarding, checkout, an import, a setup: use `Wizard` for every
multi-step process, never `ProcessSteps` or `Steps`, which are static explainers with no
state. **The wizard owns navigation, never data**: keep the fields in one `useForm`
across the steps, in a Server Action per step, or in a draft on the server.

- Give it `steps={[{ id, label, optional? }]}`, a `WizardStep id="…"` for each, and one
  `WizardFooter`. The wizard is one `<form>`, so Enter presses Next; a button of your own
  inside a step needs `type="button"`.
- `onNext(stepId, formData)` and `onComplete(formData)` may be async. Throw to stay on
  the step: the wizard shows the message in an `Alert` and moves focus to it, as the auth
  forms do.
- Spread `useWizardUrlState()` onto it to keep the step in the URL (`?step=team`). Read
  the same step in a Server Component with `parseWizardStep(await searchParams, steps,
  { completed })`. In a `Dialog` or a `Sheet`, pass `step` and `onStepChange` from state
  instead.
- Pass `completed` (the steps the app saved) so a reader can leave and come back. In a
  `linear` wizard, the default, a URL can never skip past the first step that is not
  complete.
- Each step's heading is an `h2`, announced as "Step 2 of 4: Team", and takes focus on
  every step change. Pass `as="h3"` to each `WizardStep` under another `h2`.
- `Stepper` alone shows progress the reader does not drive, such as an order's status.

**Status** — `<Badge variant="success|warning|info|destructive|muted|secondary|outline">`
(`Badge` also has `default`, `ghost` and `link`). For a whole message,
`<Alert variant="success|warning|info|destructive">`, or `default` for a neutral one.
For health or presence beside a name (running, failed, online), use
`<StatusDot variant="success|warning|info|destructive|muted" />` next to visible text, never
a coloured `span`. A dot with no text beside it needs `label`, which a screen reader reads
in its place.

Pick a message component by how far it reaches and how long it stays:

- A message about the whole app that stays on every page (a trial ending, an incident,
  maintenance tonight): `<Banner variant="default|info|success|warning|destructive">` in
  `AppShell`'s `banner` slot. Several stack, most severe first; give each its own
  `aria-label`. Set `live` only on a banner that appears after the page loads, so one the
  server renders is not read out over the page.
- A message about one page that stays until its state changes: `Alert`, in the page.
- A confirmation that vanishes in seconds ("Deployed"): `toast`. Never put anything to act
  on in one.
- A page that cannot be shown at all: `StatusScreen` (see **Empty lists and errors**).

A dismissible `Banner` hides itself and calls `onDismiss`; Glow stores nothing. Pass a
Server Action that sets a cookie, and read the cookie in the layout so the banner is not
rendered again. A banner remembered in `localStorage` flashes on every load before
hydration.

**Copy to clipboard** — `<CopyButton value={apiKey} label="Copy API key" />`, or with
text as children. Use it rather than a button of your own on `useCopyToClipboard`: it
already announces success to screen readers and shows a toast when the browser refuses.

**Overlays on a phone** — a panel that a thumb can swipe away is `Drawer`. Its parts mirror
`Sheet`'s (`DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`,
`DrawerDescription`, `DrawerFooter`, `DrawerClose`), so switching is a rename. Always
include a `DrawerTitle`: it is the drawer's accessible name. For a `Dialog` on a wide screen
and a `Drawer` on a phone, choose one with `useMediaQuery("(min-width: 768px)")`. A menu
that slides in from the side stays a `Sheet`.

**People** — a row of avatars is `AvatarGroup`, ending in
`<AvatarGroupCount label="3 more members">+3</AvatarGroupCount>`. Slice the list yourself;
the group does not truncate.

**Menus** — `DropdownMenu` and `ContextMenu` are non-modal: `modal` defaults to `false`.
A modal menu hides the page from screen readers while its buttons stay focusable, which
axe reports as `aria-hidden-focus`. Escape, a click outside and choosing an item still close
the menu. To restore the modal behaviour, which is Radix's default, pass `modal`
(`<DropdownMenu modal>`): the page then takes no clicks or scrolling until the menu closes.
Do that only when the page underneath must not react while the menu is open.

**Empty lists and errors** — pick by what happened, because each one tells the reader
something different:

- A list or view with nothing in it yet: `<EmptyState icon={…} title=… description=… action={…} />`.
- One panel, card or list that failed to load: `<ErrorState title=… description=… action={…} />`,
  same props, with a retry as the `action`.
- A page that loaded but needs attention (a failed build, a billing problem):
  `<Alert variant="destructive|warning|…">` above the content.
- A whole page that cannot be shown: `<StatusScreen variant="not-found|error|forbidden|maintenance" actions={…} />`
  in `not-found.tsx`, `error.tsx` or a maintenance page. Its title is an `h1`; pass
  `as="h2"` under another one. It renders no `<main>`, so inside `AppShell` use it alone
  and at the root wrap it in your own. In `error.tsx`, never render `error.message`: it
  can carry server detail.

Never use `Alert` for an empty state; never use `EmptyState` for an error.

**List pages** — a list of records people sort, filter, select and act on is a `DataTable`
under the `PageHeader`. For a short, fixed table with none of that, use `Table`.

- Columns are data: `{ id, header, type }`, where `type` is `text`, `number`, `currency`,
  `percent`, `date`, `datetime`, `boolean`, `status` (with `options`) or `user`. The type
  sets alignment, `Intl` formatting, a fixed width and the column's filter; `width`
  overrides the width, `filter` the filter (`false` for none), and `cell` the rendering.
  `cell` must not call hooks. Every row needs a stable `rowId`, never its position.
- **Choose the mode by where the rows live.** `mode="client"` when the page can send every
  row to the browser at once, such as a team's members or a project's API keys: pass them
  all, and the table sorts, filters, searches and pages them in memory. `mode="server"`
  when there are too many to send, or the list should be shareable: the page fetches one
  page, and the state lives in the URL, so a link, Back and reload keep it.
- `filterable` adds a `FilterBar` above the table: chips, "+ Filter" and "Clear all", with
  a field per column; a search box shows when a column is `searchable`. A filter that
  matches no column, such as "Owner is me", goes in `extraFilterFields`, and you apply it.
  Below `md` the chips move into a bottom `Drawer`. For filters above a list that is not a table,
  use `FilterBar` on its own, with `useFilterState(config)` for the URL.
- **A server-mode list page is the four files below.** Define the table once with
  `defineDataTable` in a module with no `"use client"`. The page, a Server Component,
  reads the URL with `parseDataTableSearchParams(config, await searchParams)` and
  fetches, inside a `<Suspense>` boundary so the rest of the page can be prerendered (with
  Cache Components on, the build fails without one); a small client component spreads
  `useDataTableUrlState(config)` onto `DataTable`. Both take the same config, so the server and the browser read the URL the
  same way. The state is `{ sort, filters, q, page, pageSize }`, `page` from 1; each
  filter is `{ column, type, operator, value }`, and all of them must match.
- `selectable` adds checkboxes and the bulk-action bar; `bulkActions={(selection, { clearSelection }) => …}`
  renders its buttons. In server mode, after "Select all N matching", `selection` is
  `{ all: true, except, filters, q, count }`: run the action on the server from the query,
  not from ids. A filter or search change clears the selection.
- `rowHref={(row) => …}` makes each row a link; `onRowClick` makes it a button that opens a
  `Sheet`. `rowActions={(row) => [{ label, onSelect | href, icon, destructive }, "separator"]}`
  returns data, which fills the row's "⋯" menu and its right-click menu.
- The reader can hide columns from the toolbar's "Columns" menu: `hideable` is on by
  default. `reorderable`, `resizable`, `pinnable` and
  `densities={["compact", "default", "comfortable"]}` let them move, resize and pin
  columns and change the row height (32, 40 or 52 px). A column's own setting of the same
  name overrides the table's, in either direction. The selection and actions columns are
  always pinned; columns the reader pins scroll with the rest while they would take more
  than half the table's width. All of it is one `DataTableLayout`, `{ order, hidden, widths, pinned,
  density }`: start from `defaultLayout`, or pass `layout` and `onLayoutChange` to save it.
  It decides no rows, so it never goes in the URL.
- The table scrolls with the page, and its header stays under `AppShell`'s top bar, which
  sets `--app-shell-top-bar-height`. In a `Card` or a dialog, pass `height={360}` (px, or
  any CSS length), and the table scrolls inside its own box instead.
- Past 100 rows in the DOM the table virtualises by itself: it renders the rows in view,
  keeps the `<table>`, and sets `aria-rowcount` and `aria-rowindex`. The row holding focus
  stays rendered, so focus never drops to the page. `virtualize={false}` turns it off. The
  cost: find-in-page cannot see rows that are not rendered, so a long list needs a
  `searchable` column.
- **Editing: handlers throw; Glow never saves.** Pass `onCellEdit={async (row, column, value) => …}`
  and opt columns in: `editable: true` takes the editor from `type` (`text` → `"text"`;
  `number`, `currency`, `percent` → `"number"`; `date`, `datetime` → `"date"`; `boolean` →
  `"checkbox"`; `status` → `"select"`), or set `editor` to one of those, `"combobox"` (from
  `options`) or a render function (`user` columns need one). The `date` editor hands back an
  `ISODate`; a `datetime` column keeps its time of day. The table shows the new value at
  once: save it, then update `rows`, and do not touch `rows` before the save succeeds.
  Throw to refuse: the cell goes back to its value in `rows`, is marked `aria-invalid`,
  shows the error's `message` in a tooltip and announces it. Next.js hides a thrown Server
  Action error's message in production, so have the Server Action **return** `{ error }`
  and throw `new Error(error)` in `onCellEdit`.
- With editing on, the table is an ARIA grid with one Tab stop, and every control in a cell
  or header leaves the Tab order. Do not add editing to get keyboard navigation: a
  read-only table stays a `<table>`, which reads better with a screen reader. The keys:

  | Key | Where | Does |
  | --- | --- | --- |
  | ←, →, ↑, ↓ | Any cell | Moves one cell, the header row included |
  | Home, End | Any cell | First or last cell of the row |
  | Ctrl+Home, Ctrl+End | Any cell | First cell of the header row, last cell of the last row |
  | Tab, Shift+Tab | Any cell | Leaves the grid, or comes back to the same cell |
  | Enter, Space | Header cell | Sorts; Shift adds the column to the sort |
  | Alt+↓ | Header cell | Opens the column menu |
  | Enter, F2 | Editable cell | Starts an edit (a `checkbox` cell toggles and saves; Space too) |
  | Enter, Space | Selection cell | Ticks the row (Shift: a range), or in the header every row |
  | Enter, Space, Alt+↓ | Actions cell | Opens the row's menu; Alt+↓ works from any cell of the row |
  | Shift+F10 | A row's cell | The row's right-click menu |
  | Enter | Other cell | Follows the cell's link or button, or the row's link |
  | F2 | Cell with controls | Focuses its first control; Tab moves among them, Escape returns |
  | Enter | Editing text or a number | Saves |
  | Tab, Shift+Tab | Editing | Saves, and moves to the next or previous editable cell |
  | Escape | Editing | Cancels; a `date`, `select` or `combobox` editor's first Escape closes its popover |
  | Choosing a day or option | Editing | Saves |

  Once rows group or open, the grid is a `treegrid`: rows carry `aria-level` and, when they
  open, `aria-expanded`. On a row's first cell, → opens it and ← closes it, or moves to the
  group or parent row it sits in; Enter on a group row opens or closes it.
- **Grouping is client mode only.** `groupable` lets the reader group by a column from the
  toolbar's "Group by" menu or the header menu, nested in the order chosen; a column's own
  `groupable` overrides it. A group row shows the value and its row count in the first
  column, and each column's `aggregate` (`"sum"`, `"average"`, `"min"`, `"max"` or
  `"count"`) in the others, formatted as the column's cells. A group's checkbox ticks its
  rows; a group never appears in the selection. A page holds `pageSize` groups. Control it
  with `grouping` and `onGroupingChange`. A server-mode table has one page in the browser,
  so it ignores `groupable` and warns in development.
- **Expanding rows works in both modes; pick one way per table.** `getSubRows(row)` for
  children already in the data, `onExpand(row)` returning a promise of the children for
  children on the server (a loading line while it waits, an error line with "Try again" if
  it throws), or `renderExpanded(row)` for a detail panel across the table (it must not call
  hooks). `rowCanExpand(row)` limits which rows open. `expanded` and `onExpandedChange`
  control which rows and groups are open, by id: a row's `rowId`, a group's
  `<column>:<value>`, nested as `status:failed>region:eu`. Filters and search look at
  top-level rows, and a row's checkbox ticks only that row, not its children.
- **Choose `pagination` by how the reader moves through the rows.** `"pages"` (the
  default) for most lists: a total, page controls, the page in the URL. In server mode,
  `"cursor"` for an API that reads forward with a cursor (a "Load more" button), and
  `"infinite"` for a feed read top to bottom, such as an activity log (loads as the reader
  nears the end). `false` shows every row. In client mode, `cursor` and `infinite` act as
  `false`.
- **`cursor` and `infinite`: you hold the rows and the cursor.** The state and the URL have
  no cursor. `rows` is every row loaded so far; `onLoadMore` appends the next batch and
  should return a promise, because the table calls it again only once it settles; `hasMore`
  says whether there is another batch; `rowCount` is optional, and without it "Select all
  N matching" is not offered. A sort, filter or search change calls `onStateChange`: replace
  `rows` with the first batch for the new state, and drop any batch that arrives for the
  old one. Pass `isPending` for that first batch only. The docs site's
  [Data display](https://github.com/glowitd/glowitd/blob/main/apps/docs/content/docs/components/data-display.mdx)
  page has a complete `infinite` page in four files.
- **Saved views: Glow lists and applies them; you store them.** A `DataTableView` is
  `{ id, name, layout, sort, filters, q, grouping }`. Pass `views`, and `onSaveView(name, view)`
  to offer "Save view…" (a dialog asks for the name; throw to refuse, and the dialog shows the
  message), and `onDeleteView(id)` for "Delete view". Applying a view goes back to page 1 and,
  in server mode, through `onStateChange`, so `useDataTableUrlState` writes it to the URL.
  With no backend, spread `useLocalStorageViews("deployments-views")`: it is empty on the
  server and during hydration, so it never causes a mismatch. `onViewChange(view)` reports
  every change. A date preset in a view is resolved again for today when it is applied.
- **CSV export: `exportable`.** Client mode builds the file in the browser: the columns
  showing, in display order, less any with `exportable: false` (`true` adds a hidden one),
  and every matching row in sort order (group rows left out), formatted as the cells show
  them; `exportValue({ row, value })` overrides a column's text. Server mode needs `onExport(state, { columns, filename, selection })`:
  build the file where the rows are with `toDataTableCsv(rows, config.columns, { columnIds: columns })`,
  which has no `"use client"`, and download it with `downloadCsv(csv, filename)`. Rows ticked
  one by one are exported in the browser in both modes; "Select all N matching" in server
  mode goes to `onExport` with `selection`. The file has a UTF-8 byte-order mark for Excel,
  and cells starting `=`, `+`, `-`, `@`, tab or carriage return are escaped against formula
  injection. The name is `exportFilename`, or the `aria-label` and today's date:
  `deployments-2026-12-05.csv` for `aria-label="Deployments"`.
- `loading` shows skeleton rows on the first load; `isPending` fades the rows on later
  ones, and `useDataTableUrlState` sets it for you. `error` with `onRetry` replaces the
  rows with an `ErrorState`. With no rows, the table shows its own `EmptyState` (or your
  `emptyState`), and "No matches" when `filters` or `q` are set. Do not draw these states
  yourself.
- The columns and callbacks are functions, so the table goes in a `"use client"` file of
  your own; the page around it stays a Server Component. Strings are in
  `DATA_TABLE_LABELS`; pass `labels` to translate them, `operators` one at a time.

```ts
// lib/deployments-table.ts: no "use client", so the page and the table both import it
import { defineDataTable } from "@glowitd/ui"

export type Deployment = {
  id: string
  name: string
  branch: string
  status: "ready" | "building" | "failed"
  size: number
  created: string
}

export const deploymentsTable = defineDataTable<Deployment>({
  columns: [
    { id: "name", header: "Deployment", searchable: true },
    { id: "branch", header: "Branch", searchable: true },
    {
      id: "status",
      header: "Status",
      type: "status",
      options: [
        { value: "ready", label: "Ready", variant: "success" },
        { value: "building", label: "Building", variant: "info" },
        { value: "failed", label: "Failed", variant: "destructive" },
      ],
    },
    { id: "size", header: "Size (MB)", type: "number" },
    { id: "created", header: "Created", type: "datetime" },
  ],
  defaults: { sort: [{ column: "created", direction: "desc" }] },
})
```

```tsx
// app/deployments/page.tsx
import { Suspense } from "react"
import { PageHeader, Skeleton, parseDataTableSearchParams } from "@glowitd/ui"
import { findDeployments } from "@/lib/deployments" // your data layer: a query from the state
import { deploymentsTable } from "@/lib/deployments-table"
import { DeploymentsTable } from "./deployments-table"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default function DeploymentsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <PageHeader title="Deployments" description="Every deployment, newest first." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Deployments searchParams={searchParams} />
      </Suspense>
    </>
  )
}

// Reads the URL, so it renders on each request, inside the Suspense boundary.
async function Deployments({ searchParams }: { searchParams: SearchParams }) {
  const state = parseDataTableSearchParams(deploymentsTable, await searchParams)
  const { rows, total } = await findDeployments(state)
  return <DeploymentsTable rows={rows} rowCount={total} />
}
```

```tsx
// app/deployments/deployments-table.tsx
"use client"
import { RotateCcwIcon } from "lucide-react"
import { Button, DataTable, toast, useDataTableUrlState } from "@glowitd/ui"
import { deploymentsTable, type Deployment } from "@/lib/deployments-table"
import { redeploy } from "./actions"

export function DeploymentsTable({ rows, rowCount }: { rows: Deployment[]; rowCount: number }) {
  const url = useDataTableUrlState(deploymentsTable)

  return (
    <DataTable
      mode="server"
      aria-label="Deployments"
      columns={deploymentsTable.columns}
      pageSizes={deploymentsTable.pageSizes}
      rows={rows}
      rowCount={rowCount}
      rowId="id"
      filterable
      selectable
      rowHref={(row) => `/deployments/${row.id}`}
      bulkActions={(selection, { clearSelection }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            await redeploy(selection)
            clearSelection()
            toast.success("Redeploying")
          }}
        >
          <RotateCcwIcon /> Redeploy
        </Button>
      )}
      {...url}
    />
  )
}
```

```ts
// app/deployments/actions.ts
"use server"
import type { DataTableSelection } from "@glowitd/ui"
import type { Deployment } from "@/lib/deployments-table"

export async function redeploy(selection: DataTableSelection<Deployment>) {
  if (selection.all) {
    // "Select all N matching": every row matching selection.filters and
    // selection.q, except the ids in selection.except. Run it as one query.
  } else {
    // The ids ticked: selection.ids.
  }
}
```

`findDeployments(state)` is yours: filter by `state.filters` and `state.q`, order by
`state.sort`, and return one page and the total. A page, sort or filter change pushes a
history entry; a search reaches the URL 300 ms after typing stops. The full reference, with
a stand-in data layer and the URL format, is on the docs site's
[Data display](https://github.com/glowitd/glowitd/blob/main/apps/docs/content/docs/components/data-display.mdx)
page.

**Metrics** — `<Stat label value trend={{ direction, value, inverted }} />`. Set
`inverted` when going *up* is bad (error counts, latency).

**Detail and settings pages** — both open with `PageHeader`, like every page.

- A record's fields go in `DescriptionList`, with each pair in a `DescriptionItem` holding
  a `DescriptionTerm` and a `DescriptionDetails`. It renders a `<dl>` at `Table`'s density.
  `layout="inline"` (the default) puts each term beside its value from `md` up;
  `"stacked"` puts it above; `"grid"` fits stacked pairs into columns, for the summary
  under the `PageHeader`. Show a missing value as
  `<span aria-hidden className="text-muted-foreground">—</span><span className="sr-only">Not set</span>`,
  never a blank: a blank reads as still loading.
- A record's history, or an admin area's audit log, is `ActivityFeed`. Pass `items`
  (`actor`, `action`, `target`, `time`, and optionally `icon`, `variant` and `detail`) and
  `now={new Date().toISOString()}` from the page, so the relative times ("5 min. ago") and
  the "Today" and "Yesterday" headings render on the server. It is a Server Component;
  only "Load more" needs a client component of yours, which keeps every loaded item in
  `items` and passes `hasMore` and `onLoadMore`, as with `DataTable`'s `cursor` paging.
  Its day headings are `h3`; set `headingLevel` to fit the page.
- A settings page is a stack of `SettingsSection`s (`title`, `description`, `footer` for
  the save button). It draws its own card, so add no layout of your own. Put a `Form` in
  it, or `SettingsRow`s: pass `htmlFor` with the control's `id` so the label names it, and
  `aria-describedby="<id>-description"` on the control. Irreversible actions go in a
  `variant="danger"` section, behind an `AlertDialog`.
- The section title is an `h2` under the page's `h1`. In a tab whose `PageHeader` has
  `as="h2"`, pass `as="h3"` to each `SettingsSection`.

**Charts** — `LineChart`, `AreaChart`, `BarChart` and `DonutChart` take rows, as `DataTable`
does: `data`, `x`, and `series={[{ key, label }]}`, at most five; `DonutChart` takes
`category` and `value`. `aria-label` is required. Each is themed, keyboard-reachable and
renders its data as a screen-reader table, so do not install a chart library of your own.
Past five series, fold the rest into "Other". For a trend under a number, pass
`sparkline={values}` to `Stat`; in a table cell, use `<Sparkline aria-label=… data={values} />`,
which renders on the server. Only for another library drawing on a canvas, read colours with
`chartColors()` and `getToken()` from `@glowitd/ui`. Both read computed styles, so call them
in the browser: during SSR `getToken()` returns `""` and `chartColors()` returns five empty
strings. For inline styles that must render on the server, use `tokenVar("primary")`, which
returns `var(--primary)`.

**Server vs client** — every interactive component is already marked `"use client"`. Use
them from Server Components freely. Only add `"use client"` to *your own* file when it has
its own hooks or handlers.

---

## App shell

`AppShell` is the frame around every signed-in screen: navigation, workspace, account menu
and the content region. Put it in the layout that wraps your app's routes. It stays a
Server Component, because every prop is data or an element.

```tsx
// app/(app)/layout.tsx
import Link from "next/link"
import { BoxesIcon, RocketIcon, SettingsIcon } from "lucide-react"
import { AppShell, DropdownMenuItem, ThemeToggle, UserMenu, WorkspaceSwitcher } from "@glowitd/ui"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      layout="sidebar"
      search
      nav={[
        { label: "Build", icon: <RocketIcon />, items: [
          { label: "Deployments", href: "/deployments", icon: <RocketIcon />, badge: "3" },
          { label: "Projects", href: "/projects", icon: <BoxesIcon /> },
        ] },
      ]}
      brand={<WorkspaceSwitcher value="acme" workspaces={[{ id: "acme", name: "Acme", href: "/w/acme" }]} />}
      user={
        <UserMenu name="Sam Rivera" email="sam@acme.dev">
          <DropdownMenuItem asChild><Link href="/settings"><SettingsIcon /> Settings</Link></DropdownMenuItem>
        </UserMenu>
      }
      actions={<ThemeToggle />}
    >
      {children}
    </AppShell>
  )
}
```

### Pick the layout by page count

| `layout` | For | Below `md` (768 px) |
| --- | --- | --- |
| `"topnav"` | Up to about seven pages: one bar, pages as tabs | A left sheet |
| `"sidebar"` (default) | About 10 to 25 pages: labelled groups, collapses to icons | A left sheet |
| `"rail"` | More, in sections: a rail of groups beside a panel of the group's pages | A bottom tab bar |

`nav` is the same data for all three, so moving up a layout as the app grows changes one
prop.

### The components

| Component | Job |
| --- | --- |
| `AppShell` | The frame. `nav`, `brand`, `user`, `actions`, `search`, `collapsed` / `defaultCollapsed` / `onCollapsedChange`, `fluid`, `banner` |
| `WorkspaceSwitcher` | The current workspace with a menu to switch. Goes in `brand` |
| `UserMenu` | Avatar and account menu; you pass the `DropdownMenuItem`s. Goes in `user` |
| `useAppShell` | `{ layout, placement, compact }` for your own slot content, or `null` outside a shell |

### Rules for the app shell

1. **One `AppShell`, in a layout.** Pages render inside it and start with `PageHeader`.
   The shell already renders `<main>` and a "Skip to content" link, so do not add either.
2. **Pass icons as elements**: `icon: <RocketIcon />`, never `icon: RocketIcon`. A Server
   Component cannot pass a function to a client component, and the shell is one.
3. **Do not track the active page.** The item whose `href` the URL equals or sits under is
   active, longest match winning; `/` matches only itself. Set `active: true` only to
   override that.
4. **Workspaces switch by `href`.** Give each workspace an `href` and the layout stays a
   Server Component. `onValueChange` and `onCollapsedChange` are functions, so they need a
   `"use client"` wrapper of your own.
5. **`search` searches the navigation**, not your data. For record search, leave it off
   and put your own control in `actions`.

---

## Marketing pages

Marketing pages are built from **blocks**, not from primitives. A block is a whole band of
a page: you give it content, it owns its background, spacing, heading and animation. A
landing page is a flat stack of them with no layout code of your own.

The content is defined above the page so the stack itself stays readable. `Wordmark` and the
screenshots are your own.

```tsx
// app/page.tsx
import Image from "next/image"
import Link from "next/link"
import { GaugeIcon, RotateCcwIcon, ShieldCheckIcon } from "lucide-react"
import {
  BrowserFrame,
  Button,
  CtaSection,
  Faq,
  FeatureGrid,
  Hero,
  LogoCloud,
  PricingTable,
  SiteFooter,
  SiteNav,
  SplitSection,
  StatsBand,
  ThemeToggle,
  type FaqItem,
  type FeatureCardProps,
  type FooterColumn,
  type MetricProps,
  type NavLink,
  type PricingTier,
} from "@glowitd/ui"

// Your own logo component and screenshots.
import { Wordmark } from "@/components/wordmark"
import dashboard from "@/public/dashboard.png"
import deploys from "@/public/deploys.png"
import rollbacks from "@/public/rollbacks.png"

const links: NavLink[] = [
  { label: "Product", href: "/product" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
]

const logos = ["Northwind", "Globex", "Initech", "Umbrella", "Hooli"].map((name) => (
  <span key={name} className="text-lg font-semibold">
    {name}
  </span>
))

const metrics: MetricProps[] = [
  { value: "99.99%", label: "Uptime last year" },
  { value: "42s", label: "Median deploy" },
  { value: "3,000+", label: "Teams shipping daily" },
]

const features: FeatureCardProps[] = [
  { icon: <GaugeIcon />, title: "Fast builds", description: "Incremental builds reuse every unchanged step." },
  { icon: <ShieldCheckIcon />, title: "Safe by default", description: "Every deploy gets its own preview URL." },
  { icon: <RotateCcwIcon />, title: "Instant rollback", description: "Any previous deploy is one click away." },
]

const tiers: PricingTier[] = [
  {
    name: "Starter",
    price: { monthly: "$0", annual: "$0" },
    features: ["1 project", "Preview deploys"],
    action: <Button variant="outline" asChild><Link href="/sign-up">Start free</Link></Button>,
  },
  {
    name: "Team",
    price: { monthly: "$20", annual: "$16" },
    unit: "per seat / month",
    features: ["Unlimited projects", "Instant rollback", "SSO"],
    action: <Button asChild><Link href="/sign-up?plan=team">Start a trial</Link></Button>,
    featured: true,
  },
]

const items: FaqItem[] = [
  { question: "Can I bring my own domain?", answer: "Yes, on every plan." },
  { question: "Is there a free trial?", answer: "Team has a 14-day trial with no card required." },
]

const columns: FooterColumn[] = [
  { title: "Product", links: [{ label: "Pricing", href: "/pricing" }, { label: "Changelog", href: "/changelog" }] },
  { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Careers", href: "/careers" }] },
]

export default function Page() {
  return (
    <>
      <SiteNav
        logo={<Wordmark />}
        links={links}
        actions={<><ThemeToggle /><Button size="sm">Book a demo</Button></>}
      />
      <main>
        <Hero
          tone="inverted"
          backdrop="both"
          title="Ship on Friday."
          description="Previews for every branch, and a rollback for every deploy."
          actions={<Button asChild><Link href="/sign-up">Start free</Link></Button>}
          media={
            <BrowserFrame url="app.example.com">
              <Image src={dashboard} alt="The dashboard, with three healthy deployments" />
            </BrowserFrame>
          }
        />
        <LogoCloud title="Trusted by" layout="marquee" logos={logos} />
        <StatsBand tone="muted" divided metrics={metrics} />
        <FeatureGrid eyebrow="Why" title="Everything a release needs" variant="card" features={features} />
        <SplitSection
          eyebrow="Deploys"
          title="Every branch gets a URL"
          media={<Image src={deploys} alt="A list of preview deployments, one per branch" />}
        />
        <SplitSection
          mediaSide="start"
          eyebrow="Rollback"
          title="Undo in one click"
          media={<Image src={rollbacks} alt="The rollback dialog, listing previous deploys" />}
        />
        <PricingTable tiers={tiers} annualNote="Save 20%" />
        <Faq layout="split" items={items} />
        <CtaSection
          layout="panel"
          backdrop="both"
          title="Ready to ship?"
          actions={<Button asChild><Link href="/sign-up">Start free</Link></Button>}
        />
      </main>
      <SiteFooter logo={<Wordmark />} columns={columns} />
    </>
  )
}
```

### The blocks

| Block | Job |
| --- | --- |
| `Hero` | Top of the page. One per page; it owns the `h1`. `layout="centered" \| "split"` |
| `CtaSection` | The ask. `layout="band" \| "panel" \| "split"` |
| `LogoCloud` | Customer logos. `layout="grid" \| "marquee"` — marquee is the carousel |
| `FeatureGrid` / `FeatureCard` | "What it does". `variant="plain" \| "card"` |
| `SplitSection` | Copy one side, screenshot the other. Alternate `mediaSide` down the page |
| `BentoGrid` / `BentoCard` | Mixed-size feature tiles. Vary `span` so there is a focal point |
| `StatsBand` / `Metric` | Proof numbers |
| `Testimonial` / `TestimonialCard` | `layout="featured"` (one big quote) or `"grid"` (a wall) |
| `PricingTable` | Tiers. Give a tier `price={{ monthly, annual }}` and the toggle appears |
| `PricingCard` / `BillingToggle` | One tier, and the monthly/annual switch. `PricingTable` renders both; use them for a custom layout |
| `ComparisonTable` | The detailed matrix under the pricing tiers |
| `ProcessSteps` | "How it works". Renders a real `<ol>`. `layout="timeline" \| "horizontal"` |
| `Timeline` | A dated history — changelog, roadmap |
| `ContentGrid` + `CaseStudyCard` / `BlogCard` | Customer stories and posts |
| `IntegrationGrid` | Partner/integration logos. `variant="tiles" \| "cards"` |
| `TeamGrid` / `TeamCard` | The people page. `variant="portrait" \| "row"` |
| `NewsletterSection` / `NewsletterForm` | Email capture; owns its pending/error/success states |
| `Faq` | Accordion questions. `layout="stacked" \| "split"` |
| `SiteNav` / `SiteFooter` | Page chrome, with a sheet-based mobile menu |
| `AnnouncementBar` | The thin strip above `SiteNav`. `tone="default" \| "inverted"`; with `href`, the whole bar is the link |
| `BrowserFrame` / `DeviceFrame` | Chrome around a screenshot |
| `Section` / `Container` / `SectionHeading` | Build a band the blocks do not cover |
| `sectionVariants` / `containerVariants` | The class recipes behind `Section` and `Container`, for an element that cannot be one |
| `INVERTED_PANEL` | The class string that makes any element an always-dark panel, like `tone="inverted"` |
| `GridBackdrop` / `GlowBackdrop` / `HairlineBackdrop` | Decorative backgrounds |
| `Reveal` / `Stagger` / `StaggerItem` | Scroll-triggered motion |

### Rules for marketing pages

1. **You supply images; blocks never fetch them.** Every visual is a `media` / `logo` /
   `photo` prop taking a ReactNode, so you choose `next/image`, `<img>` or an inline SVG and
   you own `remotePatterns`. Pass a real `alt`; the frames are decorative.
2. **`tone` controls the band's background**, not `className`. `"default"`, `"muted"`
   (a raised stripe), `"inverted"` (always dark, in *both* themes — the brand signature).
   Alternate `default` / `muted` down a page so bands separate without borders.
3. **Never animate above the fold.** Entrance animations server-render at `opacity: 0` and
   only appear once JavaScript runs. `Hero` therefore does not animate by default — leave it
   that way. For your own above-the-fold content, pass `disabled` to `Reveal`.
4. **Heading order is yours to keep straight.** `Hero` renders `h1`; every other block
   renders `h2` for its title, and cards with a title (`FeatureCard`, `BentoCard`,
   `PricingCard`, `CaseStudyCard`, `BlogCard`, process and timeline steps) render `h3`.
   `LogoCloud`'s title and `SiteFooter`'s column titles are labels, not headings. One
   `Hero` per page. In your own bands, `SectionHeading`'s `as` sets the level.
5. **Blocks are Server Components.** Only `SiteNav`, the pricing blocks (`PricingTable`,
   `PricingCard`, `BillingToggle`, `ComparisonTable`), the newsletter blocks
   (`NewsletterForm`, `NewsletterSection`) and the motion primitives are client components,
   because they hold state or share a file with one that does. `AnnouncementBar` stays a
   Server Component unless it is `dismissible`, and then only its dismiss button is one.
   Do not add `"use client"` to a page just to use a block.
6. **Use the display scale for marketing type**: `text-display-xs` through `text-display-2xl`.
   The app scale (`text-sm` body, `text-2xl` headings) is deliberately dense and will look
   undersized on a landing page. Blocks already pick the right size — this is for your own
   custom bands.

---

## Auth screens

The auth components are **presentational**. They own validation, pending state,
error copy and the success screens; they know nothing about Better Auth and import
nothing from it. You hand them callbacks.

`createBetterAuthHandlers` is the bridge, and it is the only thing in Glow that knows
Better Auth exists.

```tsx
// lib/auth-client.ts
import { createAuthClient } from "better-auth/react"
import { emailOTPClient, magicLinkClient, twoFactorClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [
    magicLinkClient(),
    // After a password sign-in that needs a second factor: your own /two-factor page.
    twoFactorClient({
      onTwoFactorRedirect({ twoFactorMethods }) {
        const methods = [...(twoFactorMethods ?? ["totp"]), "backup"].join(",")
        window.location.href = `/two-factor?methods=${methods}`
      },
    }),
    emailOTPClient(),
  ],
})
```

```tsx
// app/(auth)/sign-in/page.tsx
"use client"
import { AuthAside, AuthHeader, AuthLayout, SignInForm, createBetterAuthHandlers } from "@glowitd/ui"
import { authClient } from "@/lib/auth-client"
import { Wordmark } from "@/components/wordmark" // your own logo component

const handlers = createBetterAuthHandlers(authClient, {
  callbackURL: "/app",
  resetPasswordURL: "/reset-password",
})

export default function SignInPage() {
  return (
    <AuthLayout
      variant="split"
      logo={<Wordmark />}
      aside={
        <AuthAside
          quote="We moved every team onto it in a week."
          author="Priya Shah"
          role="Head of Platform, Northwind"
        />
      }
    >
      <AuthHeader title="Sign in" description="Welcome back." />
      <SignInForm
        {...handlers}
        methods={["password", "magic-link"]}
        providers={["google", "microsoft", "github", "facebook", "bitbucket"]}
        forgotPasswordHref="/forgot-password"
        signUpHref="/sign-up"
      />
    </AuthLayout>
  )
}
```

Spread the same `handlers` onto every auth form — each picks out what it needs and
ignores the rest.

The docs site's
[Auth screens](https://github.com/glowitd/glowitd/blob/main/apps/docs/content/docs/auth.mdx)
page has the matching Better Auth server configuration, including the `twoFactor` and
`emailOTP` plugins, and complete sign-up, check-email, forgot-password, reset-password,
two-factor, code sign-in and security settings pages.

### The components

| Component | Job |
| --- | --- |
| `AuthLayout` | The page shell. `variant="centred" \| "split"`; the split panel is hidden below `lg` |
| `AuthAside` | Default contents of the split layout's dark brand panel |
| `AuthHeader` | Title + description above a form. Renders an `h1` |
| `AuthFooterLink` | The "Already have an account? Sign in" line under a form |
| `SignInForm` | `methods` from `"password"`, `"magic-link"` and `"email-code"`, in any combination, plus `providers` |
| `SignUpForm` | Same methods, plus name field, password strength and a terms checkbox |
| `ForgotPasswordForm` | Request a reset link, or a reset code with `method="code"` |
| `ResetPasswordForm` | Set a new password. Pass `invalidToken` when the URL has no token; with `method="code"`, pass `email` and it asks for the code |
| `TwoFactorForm` | The second step of a sign-in: `methods` from `"totp"`, `"otp"` (an emailed code) and `"backup"`, with "Trust this device" |
| `TwoFactorSettings` | Turn two-factor on (password, QR code, first code, backup codes), regenerate backup codes, turn it off. Pass `enabled` |
| `VerifyCodeForm` | "Enter the code we emailed you". `kind="sign-in" \| "verification" \| "reset"`, with a rate-limited resend |
| `BackupCodes` | The backup codes, shown once, with "Copy all" and "Download" |
| `CheckEmail` | "We've emailed you" — `kind="magic-link" \| "verification" \| "reset"`, with a rate-limited resend |
| `VerifyEmailNotice` | The page a verification link lands on. `status="pending" \| "success" \| "error"` |
| `SocialButtons` / `SocialButton` | Provider buttons; collapse to marks when there are 4+ |
| `AuthDivider` | The "or" rule between the social buttons and the email form |
| `SOCIAL_PROVIDERS` / `NATIVE_PROVIDERS` | Every provider's label and mark, and the ids Better Auth supports natively |
| `PasswordField` | Password input with a reveal toggle and optional strength meter |
| `PasswordStrength` / `scorePassword` | The meter on its own, and the rough 0–4 score behind it |
| `AuthNotice` | The generic "dead end" screen the notices above are built from |
| `errorMessage` | Maps a Better Auth error code to copy a person can act on |
| `AUTH_ERROR_MESSAGES` | The map `errorMessage` reads, so you can extend or translate it |
| `createBetterAuthHandlers` | The adapter: a Better Auth client in, the forms' callbacks out |

### Rules for auth screens

1. **Handlers throw; the form catches.** Every `on*` callback may be async and should
   throw on failure, `onSocial` included. The form renders the message in an alert,
   moves focus to it and clears its pending state, so a failed sign-in never becomes
   an unhandled rejection. `SocialButtons` on its own does the same: it shows the
   message in an alert under the buttons, or passes the error to `onError` if you give
   it one. `createBetterAuthHandlers` already converts Better Auth's returned
   `{ error }` into a throw for you.
2. **Never reveal whether an account exists.** `errorMessage` deliberately maps
   `USER_NOT_FOUND` and `INVALID_PASSWORD` to the *same* sentence, and
   `ForgotPasswordForm` reports success for any valid email. Do not "improve" this —
   distinguishing them hands out a working account-enumeration oracle.
3. **Bitbucket is not a native Better Auth provider.** Configure it on the server with
   the `genericOAuth` plugin and `providerId: "bitbucket"`, the id Glow uses. The client
   needs no plugin for it: `genericOAuth` registers its providers as social ones, so the
   adapter signs in to Bitbucket with `signIn.social`, like `google`, `microsoft`,
   `github` and `facebook`. Better Auth 1.7 removed `genericOAuthClient()` and
   `signIn.oauth2`; do not add them. The callback URL to register with Bitbucket is
   `/api/auth/callback/bitbucket` on Better Auth 1.7, and
   `/api/auth/oauth2/callback/bitbucket` on 1.6.
4. **Provider marks keep their own colours.** [`src/auth/providers.tsx`](https://github.com/glowitd/glowitd/blob/main/packages/ui/src/auth/providers.tsx)
   is the one file in Glow allowed raw hex — a recoloured Google "G" is unrecognisable and
   against Google's brand terms. GitHub's mark is `currentColor` on purpose. Do not theme
   them, and check each provider's brand guidelines before a public launch.
5. **Password rules here are presentational.** `minPasswordLength` styles the message;
   the real policy lives on the server in Better Auth's
   `emailAndPassword.minPasswordLength`. Keep the two in step.
6. **Read the reset token yourself.** `ResetPasswordForm` never touches the URL —
   read `?token=` in the page, pass it as `createBetterAuthHandlers(authClient, { token })`,
   and set `invalidToken` when it is missing. Route to the two-factor page yourself the
   same way: `twoFactorClient({ onTwoFactorRedirect })` sends the person to your
   `/two-factor` page with the methods in the URL, and the page passes them to
   `TwoFactorForm`. Better Auth reports the methods there from 1.6.2; add `"backup"`
   yourself, because it never lists it.
7. **Sending a code reveals nothing either.** Sending a sign-in, verification or reset
   code reports success for any valid email, and checking a code for an unknown address
   fails as a wrong code does. The adapter maps Better Auth's `USER_NOT_FOUND` to those
   answers. Keep it that way.
8. **Codes never go in the URL**, never reach `console`, and are cleared from the form
   after a failed attempt. Pass the email address between pages if you must, never the
   code.
9. **Backup codes are shown once.** `BackupCodes` warns that each works once and will not
   be shown again. Never store or log them in your app; Better Auth keeps them encrypted.
10. **Code length is presentational**, like `minPasswordLength`. The server decides it:
    `twoFactor({ totpOptions: { digits } })` and `emailOTP({ otpLength })`, both 6 by
    default. Keep `length` and `codeLength` in step.
11. **Better Auth 1.6 and 1.7 are supported.** Glow's CI type-checks the auth samples
    on this page and on the docs site's Auth screens page against Better Auth 1.6.35 and
    1.7.30. Sign-in with Bitbucket, two-factor setup and emailed-code sign-in were run end
    to end against both. Password reset by link also works on 1.2 to 1.5; reset by code
    needs 1.4 or later (`emailOtp.requestPasswordReset`).

---

## Documentation sites

The docs layer covers developer documentation, blog posts and release notes. It is
**Fumadocs-independent** — `DocSearch` takes a search function, so it works with Fumadocs,
Algolia or anything else — but there is a theme bridge for Fumadocs specifically.

### Setting up a Fumadocs site

Follow **Setting up a new app**, then add the bridge to `app/globals.css`, after the Glow
import:

```css title="app/globals.css"
@import "@glowitd/ui/styles.css";
@import "@glowitd/ui/fumadocs.css";

/* Fumadocs' compiled layouts need scanning for the classes they use. */
@source "../node_modules/fumadocs-ui/dist/**/*.js";
```

Then hand Fumadocs the component map, so authors write `<Callout>` with no import:

```tsx title="mdx-components.tsx"
import { glowMdxComponents } from "@glowitd/ui"
import defaultComponents from "fumadocs-ui/mdx"
import type { MDXComponents } from "mdx/types"

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return { ...defaultComponents, ...glowMdxComponents, ...components }
}
```

### The stylesheets

| Import | When |
| --- | --- |
| `@glowitd/ui/styles.css` | Always. The token layer. |
| `@glowitd/ui/fumadocs.css` | A Fumadocs site. Brings the prose theme with it. |
| `@glowitd/ui/prose.css` | Long-form content **without** Fumadocs. Registers Tailwind Typography. |

**Never import both `fumadocs.css` and `prose.css`.** Fumadocs registers its own typography
plugin; loading the official one as well defines `.prose` twice and the official light-mode
defaults win. The symptom is unreadable body text in dark mode.

### The components

| Component | Job |
| --- | --- |
| `Prose` | Long-form content. `prose prose-glow`, sized `sm` / `base` / `lg` |
| `CodeBlock` | Chrome around a code sample: filename bar, copy button, scrolling body |
| `InstallCommand` | One snippet, four package managers, with copy. `MANAGERS` lists them |
| `Callout` | `note` / `info` / `tip` / `warning` / `danger`. `calloutVariants` is its class recipe |
| `Steps` / `Step` | A numbered walkthrough. Counts **headings**, not children |
| `DocCards` / `DocCard` | Link cards for a section landing page |
| `FileTree` / `Folder` / `File` | Project structure, as a real `role="tree"` |
| `TableOfContents` | "On this page", with scroll-spy |
| `DocHeader` / `DocPager` / `DocFooter` | Page furniture |
| `PropsTable` | Component API. Table on wide screens, cards on narrow |
| `Endpoint` / `ParamTable` / `ResponseTable` | HTTP API reference |
| `ComponentPreview` | A live component beside its source, with a preview-scoped theme toggle |
| `DocSearch` | Command palette (⌘K, `/`). You supply the search function |
| `VersionSwitcher` | Versions, locales or products |
| `PostHeader` / `PostListItem` / `PostMeta` | Blog |
| `Changelog` / `Release` / `ReleaseSection` | Release notes, Keep-a-Changelog vocabulary |
| `glowMdxComponents` | The MDX map |

### Rules for docs

1. **Do not restyle Shiki.** Fumadocs' own `shiki.css` already binds `--shiki-light` /
   `--shiki-dark` for block and inline code, line numbers, diffs and highlighted lines.
   A second set of rules only fights it.
2. **`Steps` numbers headings.** MDX flattens a step into sibling nodes — an `h3`, a
   paragraph, a code block — so write headings and let the counter find them. Do not
   number them yourself.
3. **Reserve `danger` for actual danger.** A page where everything is red reads as a page
   where nothing is.
4. **Use `InstallCommand`, not four code blocks.** Hand-written manager variants drift
   apart the first time a package name changes.
5. **Extending Fumadocs' `frontmatterSchema` breaks under zod 4.** Its `_openapi` field
   carries a recursive JSON type that blows TypeScript's instantiation depth. Declare the
   frontmatter with a plain `z.object` instead — see
   [`apps/docs/source.config.ts`](https://github.com/glowitd/glowitd/blob/main/apps/docs/source.config.ts)
   in the Glow repo.

---

## Pulling components into an app (shadcn registry)

To own and edit a component's source rather than import it:

```bash
npx shadcn@latest add https://glowitd.dev/r/button.json
```

Install the whole system that way with `.../r/glow.json`, or just the tokens with
`.../r/glow-theme.json`. The registry is generated from Glow's source, so it never
drifts. Items land at `components/ui/*`, `lib/*` and `hooks/*` in the target app.
