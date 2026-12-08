// The types, strings and pure helpers behind `FileUpload`. No "use client", so
// a Server Component can import `FILE_UPLOAD_LABELS` and lay its own over it.

/** What `onUpload` may resolve with. Both are optional. */
export type UploadResult = {
  /** Your storage key or record id. It replaces the file's local id, and is what `name` posts. */
  id?: string
  /** Where the file can be read. Shown as the avatar or thumbnail, and posted by `name` when there is no `id`. */
  url?: string
}

/** The second argument of `onUpload`. */
export type UploadContext = {
  /** Report progress as a fraction from 0 to 1. */
  onProgress: (fraction: number) => void
  /** Aborts when the person presses Cancel, removes the file or replaces it. Stop the upload then. */
  signal: AbortSignal
}

/** One file in a `FileUpload`'s list, as `value` and `onValueChange` carry it. */
export type UploadedFile = {
  /** A local id until `onUpload` resolves with an `id`; then that id. */
  id: string
  name: string
  /** In bytes. */
  size: number
  /** The MIME type, or `""` when the browser does not know it. */
  type: string
  url?: string
  status: "uploading" | "done" | "error"
  /** From 0 to 1 while uploading; `undefined` while waiting for a free slot. */
  progress?: number
  /** The message shown on the file when `status` is `"error"`. */
  error?: string
}

/**
 * Every string a `FileUpload` shows or announces. A name in braces is a
 * template: `{name}` is a file's name, `{size}` and `{limit}` are sizes
 * formatted with `Intl`, `{types}` lists the accepted types, `{max}` is a
 * count and `{percent}` a percentage. Templates rather than functions, so a
 * Server Component can pass `labels`.
 */
export type FileUploadLabels = {
  /** The drop area's text with `multiple`. */
  dropzone: string
  /** The drop area's text for one file. */
  dropzoneSingle: string
  /** The drop area's text while files are dragged over it. */
  dropzoneActive: string
  /** The `"button"` variant's text with `multiple`. */
  button: string
  /** The `"button"` variant's text for one file. */
  buttonSingle: string
  /** The `"avatar"` variant's button while it has no image. */
  avatarUpload: string
  /** The `"avatar"` variant's button once it has one. */
  avatarReplace: string
  /** The `"avatar"` variant's remove button. */
  avatarRemove: string
  /** The `"avatar"` variant's cancel button, while uploading. Its name is `cancel`. */
  avatarCancel: string
  /** The `"avatar"` variant's retry button, after a failure. Its name is `retry`. */
  avatarRetry: string
  /** The hint under the drop area when both `accept` and `maxSize` are set. */
  hintTypesAndSize: string
  /** The hint with only `accept`. */
  hintTypes: string
  /** The hint with only `maxSize`. */
  hintSize: string
  /** The name of the list of files. */
  list: string
  /** A file waiting for a free upload slot. */
  waiting: string
  /** The percentage beside a progress bar. */
  progress: string
  /** The cancel button's name and tooltip. */
  cancel: string
  /** The retry button's name and tooltip. */
  retry: string
  /** The remove button's name and tooltip. */
  remove: string
  /** Announced when a file starts uploading. */
  announceUploading: string
  /** Announced when a file has uploaded. */
  announceDone: string
  /** Announced when a file fails. `{error}` is its message. */
  announceFailed: string
  /** Announced when a file is removed. */
  announceRemoved: string
  /** Announced when an upload is cancelled. */
  announceCancelled: string
  /** A refused file of a type `accept` does not allow. */
  rejectedType: string
  /** A refused file over `maxSize`. */
  rejectedSize: string
  /** A refused file past `maxFiles`. */
  rejectedCount: string
  /** A refused extra file, when several are dropped on a one-file `FileUpload`. */
  rejectedSingle: string
  /** Shown on a file when `onUpload` throws something with no message. */
  uploadFailed: string
  /** Shown on a file when `onRemove` throws. `{error}` is its message. */
  removeFailed: string
  /** How `{types}` names `image/*`. */
  images: string
  /** How `{types}` names `video/*`. */
  videos: string
  /** How `{types}` names `audio/*`. */
  audio: string
  /** How `{types}` names `text/*`. */
  text: string
}

/** A `labels` prop: any of `FILE_UPLOAD_LABELS`, the rest default. */
export type FileUploadLabelsInput = Partial<FileUploadLabels>

/**
 * The default English strings of `FileUpload`. Spread them to translate or
 * reword a few, and pass the result as `labels`:
 *
 * ```tsx
 * <FileUpload
 *   onUpload={onUpload}
 *   labels={{ dropzone: "Drop invoices here or browse", rejectedSize: "{name} is too big ({size}); keep it under {limit}" }}
 * />
 * ```
 *
 * `FileUpload` lays `labels` over these, so pass only the strings you change.
 */
export const FILE_UPLOAD_LABELS: FileUploadLabels = {
  dropzone: "Drop files here or browse",
  dropzoneSingle: "Drop a file here or browse",
  dropzoneActive: "Drop to upload",
  button: "Upload files",
  buttonSingle: "Upload a file",
  avatarUpload: "Upload",
  avatarReplace: "Replace",
  avatarRemove: "Remove",
  avatarCancel: "Cancel",
  avatarRetry: "Retry",
  hintTypesAndSize: "{types}, up to {size}",
  hintTypes: "{types}",
  hintSize: "Up to {size}",
  list: "Files",
  waiting: "Waiting",
  progress: "{percent}",
  cancel: "Cancel upload of {name}",
  retry: "Retry upload of {name}",
  remove: "Remove {name}",
  announceUploading: "Uploading {name}",
  announceDone: "{name} uploaded",
  announceFailed: "{name} failed: {error}",
  announceRemoved: "Removed {name}",
  announceCancelled: "Cancelled upload of {name}",
  rejectedType: "{name} isn't an accepted type: {types}",
  rejectedSize: "{name} is {size}; the limit is {limit}",
  rejectedCount: "{name} wasn't added; the limit is {max} files",
  rejectedSingle: "{name} wasn't added; this takes one file",
  uploadFailed: "The upload failed. Try again.",
  removeFailed: "{name} wasn't removed: {error}",
  images: "images",
  videos: "videos",
  audio: "audio",
  text: "text files",
}

/** Fill a label template; a name with no value is left as it is, so a typo shows. */
export function fillUploadLabel(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name]
    return value === undefined ? match : String(value)
  })
}

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const

/**
 * A size in bytes as text, in binary steps of 1,024 with the usual short
 * units, so `50 * 1024 * 1024` reads "50 MB": `Intl.NumberFormat` with
 * `style: "unit"`.
 */
export function formatFileSize(bytes: number, locale: string): string {
  let value = Math.max(0, bytes)
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit++
  }
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: UNITS[unit],
    // Short "byte" is "7 byte" in English, so bytes are spelt out: "7 bytes".
    unitDisplay: unit === 0 ? "long" : "short",
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value)
}

/** Whether `file` matches one entry of `accept`: an extension, an exact MIME type, or `type/*`. */
export function acceptsFile(file: { name: string; type: string }, accept: readonly string[] | undefined) {
  if (!accept || accept.length === 0) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return accept.some((entry) => {
    const rule = entry.trim().toLowerCase()
    if (!rule) return false
    if (rule.startsWith(".")) return name.endsWith(rule)
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1))
    return type === rule
  })
}

/** Whether `accept` lets an image through, so pasting one should be offered. */
export function acceptsImages(accept: readonly string[] | undefined) {
  if (!accept || accept.length === 0) return true
  return accept.some((entry) => {
    const rule = entry.trim().toLowerCase()
    return rule === "image/*" || rule.startsWith("image/") || [".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif"].includes(rule)
  })
}

/** A short name for one `accept` entry: `.csv` and `text/csv` are "CSV", `image/*` is "images". */
function typeName(entry: string, labels: FileUploadLabels): string {
  const rule = entry.trim().toLowerCase()
  if (rule.startsWith(".")) return rule.slice(1).toUpperCase()
  const [kind = "", sub = ""] = rule.split("/")
  if (sub === "*") {
    const groups: Record<string, string> = {
      image: labels.images,
      video: labels.videos,
      audio: labels.audio,
      text: labels.text,
    }
    return groups[kind] ?? kind
  }
  // `application/vnd.ms-excel` → "MS-EXCEL"; `image/svg+xml` → "SVG".
  return sub.replace(/^(x-|vnd\.)/, "").replace(/\+.*$/, "").toUpperCase()
}

/** `accept` as a list a person can read: "PDF or CSV", "images, PDF or CSV". */
export function describeAccept(
  accept: readonly string[] | undefined,
  labels: FileUploadLabels,
  locale: string
): string {
  if (!accept || accept.length === 0) return ""
  const names = Array.from(new Set(accept.map((entry) => typeName(entry, labels)).filter(Boolean)))
  return new Intl.ListFormat(locale, { type: "disjunction" }).format(names)
}

/** Why `file` is refused, or `null` when it is accepted. Count is checked by the caller. */
export function rejectionFor(
  file: File,
  options: { accept?: readonly string[]; maxSize?: number; locale: string; labels: FileUploadLabels }
): string | null {
  const { accept, maxSize, locale, labels } = options
  if (!acceptsFile(file, accept)) {
    return fillUploadLabel(labels.rejectedType, {
      name: file.name,
      types: describeAccept(accept, labels, locale),
    })
  }
  if (maxSize !== undefined && file.size > maxSize) {
    return fillUploadLabel(labels.rejectedSize, {
      name: file.name,
      size: formatFileSize(file.size, locale),
      limit: formatFileSize(maxSize, locale),
    })
  }
  return null
}

/** The message to show for anything an `onUpload` or `onRemove` threw. */
export function thrownMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message
  if (typeof error === "string" && error) return error
  return fallback
}
