import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react"

import { Button } from "../../src/components/button"
import { DataTable } from "../../src/components/data-table"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "../../src/components/field"
import { FileUpload } from "../../src/components/file-upload"
import { SettingsSection } from "../../src/components/settings-section"
import type { UploadContext, UploadedFile, UploadResult } from "../../src/lib/file-upload-model"
import type { DataTableColumn } from "../../src/lib/data-table-model"

const meta: Meta = { title: "Components/FileUpload", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

/** Resolves after `ms`, or rejects at once when `signal` aborts. */
function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason)
    const timer = setTimeout(resolve, ms)
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer)
        reject(signal.reason)
      },
      { once: true }
    )
  })
}

const failedOnce = new Set<string>()

/**
 * Stands in for a real upload: twenty progress steps over `ms`. A file whose
 * name contains "fail" fails halfway the first time, and succeeds on Retry.
 */
function mockUpload(ms = 3000) {
  return async (file: File, { onProgress, signal }: UploadContext): Promise<UploadResult> => {
    const failNow = file.name.includes("fail") && !failedOnce.has(file.name)
    for (let step = 1; step <= 20; step++) {
      await wait(ms / 20, signal)
      if (failNow && step === 10) {
        failedOnce.add(file.name)
        throw new Error("The storage service timed out. Try again.")
      }
      onProgress(step / 20)
    }
    return { id: `upl_${Math.random().toString(36).slice(2, 10)}` }
  }
}

/** Puts files on a story's file inputs, the way choosing them in the picker does. */
function choose(root: HTMLElement, files: File[]) {
  for (const input of root.querySelectorAll<HTMLInputElement>('input[type="file"]')) {
    const transfer = new DataTransfer()
    for (const file of files) transfer.items.add(file)
    input.files = transfer.files
    input.dispatchEvent(new Event("change", { bubbles: true }))
  }
}

const bytes = (size: number, name: string, type: string) =>
  new File([new Uint8Array(size)], name, { type })

const MB = 1024 * 1024

/**
 * The default variant, for several files. Each one uploads through a mock
 * `onUpload` with progress; name a file with "fail" in it to see it fail and
 * Retry, and press the cross to cancel.
 */
export const Dropzone: Story = {
  render: () => (
    <div className="max-w-xl">
      <FileUpload
        multiple
        accept={["application/pdf", ".csv", "image/*"]}
        maxSize={50 * MB}
        onUpload={mockUpload()}
      />
    </div>
  ),
}

/** One file: a new one replaces the one in the list. */
export const DropzoneSingle: Story = {
  render: () => (
    <div className="max-w-xl">
      <FileUpload accept={[".csv"]} maxSize={5 * MB} onUpload={mockUpload(1500)} />
    </div>
  ),
}

/** A button for tight spaces, with the same list below it. */
export const ButtonVariant: Story = {
  name: "Button",
  render: () => (
    <div className="max-w-xl">
      <FileUpload variant="button" multiple maxFiles={5} onUpload={mockUpload()} />
    </div>
  ),
}

/** A round preview with Upload, Replace and Remove. Choose an image to see it. */
export const Avatar: Story = {
  render: () => (
    <FileUpload
      variant="avatar"
      maxSize={2 * MB}
      avatarFallback="SR"
      onUpload={mockUpload(2000)}
    />
  ),
}

/** Every state a file can be in, from a controlled `value`. */
export const States: Story = {
  render: () => {
    const [files, setFiles] = React.useState<UploadedFile[]>([
      { id: "a", name: "q3-revenue.pdf", size: 2.4 * MB, type: "application/pdf", status: "uploading", progress: 0.42 },
      { id: "b", name: "customers.csv", size: 860 * 1024, type: "text/csv", status: "uploading" },
      {
        id: "c",
        name: "architecture-diagram-final-v3-reviewed.png",
        size: 5.1 * MB,
        type: "image/png",
        status: "error",
        error: "The storage service timed out. Try again.",
      },
      { id: "d", name: "contract.pdf", size: 312 * 1024, type: "application/pdf", status: "done" },
    ])
    return (
      <div className="max-w-xl">
        <FileUpload
          multiple
          accept={["application/pdf", ".csv", "image/*"]}
          maxSize={50 * MB}
          value={files}
          onValueChange={setFiles}
          onUpload={mockUpload()}
        />
      </div>
    )
  },
}

/**
 * Files refused before `onUpload` runs: a type `accept` does not allow, one
 * over `maxSize`, and one past `maxFiles`.
 */
export const Rejections: Story = {
  render: () => (
    <div className="max-w-xl">
      <FileUpload
        multiple
        accept={["application/pdf", ".csv"]}
        maxSize={1 * MB}
        maxFiles={2}
        onUpload={mockUpload(20 * 60_000)}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    choose(canvasElement, [
      bytes(1024, "report.exe", "application/x-msdownload"),
      bytes(3 * MB, "scan.pdf", "application/pdf"),
      bytes(2048, "january.csv", "text/csv"),
      bytes(2048, "february.csv", "text/csv"),
      bytes(2048, "march.csv", "text/csv"),
    ])
  },
}

type InviteState = { attachments?: string[]; error?: string; sent?: boolean }

/** Stands in for a Server Action: it receives the ids `name` posts, not the files. */
async function submitTicket(_previous: InviteState, formData: FormData): Promise<InviteState> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  const attachments = formData.getAll("attachments").map(String)
  if (attachments.length === 0) return { error: "Attach at least one screenshot or log." }
  return { attachments, sent: true }
}

/**
 * Inside `Field`, posting to a Server Action. The action gets one
 * `attachments` value per finished upload: the id `onUpload` returned.
 */
export const InFieldWithServerAction: Story = {
  name: "In a Field, posting to a Server Action",
  render: () => {
    const [state, action, pending] = React.useActionState(submitTicket, {})
    return (
      <form action={action} className="grid max-w-xl gap-4">
        <Field>
          <FieldLabel>Attachments</FieldLabel>
          <FieldControl>
            <FileUpload
              name="attachments"
              multiple
              accept={["image/*", ".log", ".txt"]}
              maxSize={10 * MB}
              onUpload={mockUpload(1500)}
            />
          </FieldControl>
          <FieldDescription>Screenshots or logs that show the problem.</FieldDescription>
          <FieldError>{state.error}</FieldError>
        </Field>
        <Button type="submit" disabled={pending} className="justify-self-start">
          {pending ? "Sending…" : "Send ticket"}
        </Button>
        {state.sent ? (
          <p className="text-sm text-success">Sent with {state.attachments?.join(", ")}.</p>
        ) : null}
      </form>
    )
  },
}

/** The avatar variant in a `SettingsSection`, as a profile page has it. */
export const AvatarInSettingsSection: Story = {
  name: "Avatar in a SettingsSection",
  render: () => (
    <div className="max-w-5xl">
      <SettingsSection
        title="Profile photo"
        description="Shown beside your name across the workspace. PNG, JPEG or WebP, up to 2 MB."
      >
        <FileUpload
          variant="avatar"
          accept={["image/png", "image/jpeg", "image/webp"]}
          maxSize={2 * MB}
          avatarFallback="SR"
          defaultValue={[{ id: "current", name: "sam.png", size: 48_000, type: "image/png", status: "done" }]}
          onUpload={mockUpload(2000)}
          onRemove={() => new Promise((resolve) => setTimeout(resolve, 300))}
        />
      </SettingsSection>
    </div>
  ),
}

type Customer = { id: string; name: string; email: string; plan: string; seats: number }

const CUSTOMER_COLUMNS: DataTableColumn<Customer>[] = [
  { id: "name", header: "Name" },
  { id: "email", header: "Email" },
  { id: "plan", header: "Plan" },
  { id: "seats", header: "Seats", type: "number" },
]

/** A small CSV reader for the story: no quoted commas. */
function parseCustomers(text: string): Customer[] {
  const [head, ...lines] = text.trim().split(/\r?\n/)
  const keys = (head ?? "").split(",").map((k) => k.trim().toLowerCase())
  return lines.filter(Boolean).map((line, i) => {
    const cells = line.split(",")
    const get = (key: string) => cells[keys.indexOf(key)]?.trim() ?? ""
    return { id: String(i + 1), name: get("name"), email: get("email"), plan: get("plan"), seats: Number(get("seats")) }
  })
}

const SAMPLE_CSV = `name,email,plan,seats
Northwind,ops@northwind.example,Team,24
Globex,it@globex.example,Enterprise,180
Initech,admin@initech.example,Starter,3`

/**
 * A CSV import that fills a `DataTable`. Here `onUpload` reads the file in
 * the browser instead of sending it; a real import would post it and read the
 * rows back.
 */
export const CsvImport: Story = {
  name: "CSV import into a DataTable",
  render: () => {
    const [rows, setRows] = React.useState<Customer[]>([])
    const onUpload = async (file: File, { onProgress, signal }: UploadContext) => {
      const text = await file.text()
      await wait(300, signal)
      onProgress(0.5)
      const parsed = parseCustomers(text)
      if (parsed.length === 0) throw new Error("No rows found. The first line must be name,email,plan,seats.")
      await wait(300, signal)
      setRows(parsed)
    }
    return (
      <div className="grid max-w-3xl gap-6">
        <FileUpload
          accept={[".csv", "text/csv"]}
          maxSize={5 * MB}
          onUpload={onUpload}
          onRemove={() => setRows([])}
          labels={{ dropzoneSingle: "Drop a customers CSV here or browse" }}
        />
        <Button
          variant="outline"
          size="sm"
          className="justify-self-start"
          onClick={(event) => {
            const root = event.currentTarget.closest<HTMLElement>(".grid")
            if (root) choose(root, [new File([SAMPLE_CSV], "customers.csv", { type: "text/csv" })])
          }}
        >
          Use the sample CSV
        </Button>
        <DataTable
          mode="client"
          aria-label="Imported customers"
          columns={CUSTOMER_COLUMNS}
          rows={rows}
          rowId="id"
          pagination={false}
        />
      </div>
    )
  },
}

/** Disabled: nothing opens, and drops are ignored. */
export const Disabled: Story = {
  render: () => (
    <div className="grid max-w-xl gap-6">
      <FileUpload disabled accept={[".csv"]} onUpload={mockUpload()} />
      <FileUpload variant="button" disabled onUpload={mockUpload()} />
    </div>
  ),
}
