"use client"

import * as React from "react"
import { FileIcon, ImageIcon, RotateCcwIcon, UploadIcon, UserIcon, XIcon } from "lucide-react"

import {
  FILE_UPLOAD_LABELS,
  acceptsImages,
  describeAccept,
  fillUploadLabel,
  formatFileSize,
  rejectionFor,
  thrownMessage,
  type FileUploadLabels,
  type FileUploadLabelsInput,
  type UploadContext,
  type UploadResult,
  type UploadedFile,
} from "../lib/file-upload-model"
import { cn } from "../lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar"
import { Button } from "./button"
import { Progress } from "./progress"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

export type FileUploadProps = {
  /**
   * `"dropzone"` (default): a dashed drop area with the file list below.
   * `"button"`: a button that opens the file picker, with the list below.
   * `"avatar"`: a round image preview with Upload, Replace and Remove; one file.
   */
  variant?: "dropzone" | "button" | "avatar"
  /**
   * Upload one file. Glow calls it once per accepted file, at most
   * `concurrency` at a time, and never sends a file anywhere itself. Report
   * progress with `onProgress(fraction)`, stop when `signal` aborts, and throw
   * on failure: the message is shown on the file, with Retry.
   */
  onUpload: (file: File, context: UploadContext) => Promise<UploadResult | void>
  /**
   * Called when the person removes a finished file. It may be async; if it
   * throws, the file stays and the message is shown on it. Files that failed,
   * or are still uploading, are dropped without calling it.
   */
  onRemove?: (file: UploadedFile) => void | Promise<unknown>
  /**
   * The types to accept: MIME types, `type/*` wildcards and extensions, such as
   * `["image/*", ".csv"]`. Default: any. The `"avatar"` variant defaults to
   * `["image/*"]`.
   */
  accept?: string[]
  /** The largest file, in bytes. `50 * 1024 * 1024` reads "50 MB". */
  maxSize?: number
  /** With `multiple`, the most files the list may hold. */
  maxFiles?: number
  /**
   * Accept several files. Default `false`: a new file then replaces the one in
   * the list, without calling `onRemove` for it. The `"avatar"` variant always
   * holds one.
   */
  multiple?: boolean
  /** How many uploads run at once. Default `3`. */
  concurrency?: number
  /** The list, controlled. Pass it with `onValueChange`. */
  value?: UploadedFile[]
  /** The starting list, such as the current avatar, when uncontrolled. */
  defaultValue?: UploadedFile[]
  /** Called with the new list on every change, progress included. */
  onValueChange?: (files: UploadedFile[]) => void
  /**
   * Renders one hidden input with this name per finished file, holding the
   * `id` from `onUpload`'s result, or its `url` when the result has no id. A
   * form then posts what was uploaded, not the bytes.
   */
  name?: string
  disabled?: boolean
  /** Replaces any of `FILE_UPLOAD_LABELS`. */
  labels?: FileUploadLabelsInput
  /** Formats sizes, percentages and the list of types. Default `"en-US"`. */
  locale?: string
  /** Shown in the `"avatar"` variant while it has no image, such as initials. Default: a person icon. */
  avatarFallback?: React.ReactNode
  /** Classes for the outer wrapper. */
  className?: string
  /**
   * Goes on the drop area, the button or the avatar's Upload button, so a
   * `<Label htmlFor>`, `FieldControl` or `FormControl` names it.
   */
  id?: string
  ref?: React.Ref<HTMLButtonElement>
  onBlur?: React.FocusEventHandler<HTMLButtonElement>
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

/** An icon button whose name shows in a tooltip on hover and focus. */
function IconButton({
  label,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={label} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

const percentFormat = (locale: string) =>
  new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 })

/**
 * A file picker that uploads through your own handler, and shows progress,
 * Cancel, Retry and Remove for each file. **Glow never uploads**: it calls
 * `onUpload(file, { onProgress, signal })` once per accepted file, and you
 * send the file wherever it goes — a presigned URL, a route handler or a
 * Server Action.
 *
 * ```tsx
 * "use client"
 * import { FileUpload, uploadWithProgress, type UploadContext } from "@glowitd/ui"
 *
 * // `presignUpload` is your Server Action, returning a presigned PUT `url` and its `key`.
 * async function onUpload(file: File, { onProgress, signal }: UploadContext) {
 *   const { url, key } = await presignUpload(file.name, file.type, file.size)
 *   await uploadWithProgress(url, file, { onProgress, signal })
 *   return { id: key }
 * }
 *
 * export function Attachments() {
 *   return (
 *     <FileUpload
 *       multiple
 *       accept={["application/pdf", ".csv"]}
 *       maxSize={50 * 1024 * 1024}
 *       name="attachments"
 *       onUpload={onUpload}
 *     />
 *   )
 * }
 * ```
 *
 * A file of the wrong type, over `maxSize` or past `maxFiles` is refused
 * before `onUpload` runs, with a message naming the file and the rule. The
 * server must check again: anything in the browser can be bypassed.
 *
 * The drop area is a `button`: a click, Enter or Space opens the picker, and
 * pasting an image while it has focus adds it when `accept` allows images.
 * Dragging files anywhere on the page highlights it, and a drop outside it is
 * ignored rather than opening the file. A polite live region announces each
 * upload starting, finishing, failing and being removed.
 *
 * Inside `FieldControl` or `FormControl` it takes the field's `id`,
 * `aria-describedby` and `aria-invalid` on the drop area, the button or the
 * avatar's Upload button. With react-hook-form, pass `field.value` and
 * `field.onChange` as `value` and `onValueChange`.
 */
function FileUpload({
  variant = "dropzone",
  onUpload,
  onRemove,
  accept: acceptProp,
  maxSize,
  maxFiles,
  multiple: multipleProp = false,
  concurrency = 3,
  value,
  defaultValue = [],
  onValueChange,
  name,
  disabled = false,
  labels: labelsProp,
  locale = "en-US",
  avatarFallback,
  className,
  id,
  ref,
  onBlur,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: FileUploadProps) {
  const labels = React.useMemo<FileUploadLabels>(
    () => ({ ...FILE_UPLOAD_LABELS, ...labelsProp }),
    [labelsProp]
  )
  const avatar = variant === "avatar"
  const multiple = avatar ? false : multipleProp
  const accept = acceptProp ?? (avatar ? ["image/*"] : undefined)
  const acceptKey = accept?.join(",") ?? ""

  // The list: controlled when `value` is defined.
  const [own, setOwn] = React.useState<UploadedFile[]>(defaultValue)
  const controlled = value !== undefined
  const files = controlled ? value : own
  const listRef = React.useRef(files)
  React.useLayoutEffect(() => {
    listRef.current = files
  }, [files])
  const onValueChangeRef = React.useRef(onValueChange)
  const onUploadRef = React.useRef(onUpload)
  React.useLayoutEffect(() => {
    onValueChangeRef.current = onValueChange
    onUploadRef.current = onUpload
  })

  /** Change the list from its latest state, so progress events that land together all apply. */
  const commit = React.useCallback(
    (update: (list: UploadedFile[]) => UploadedFile[]) => {
      const next = update(listRef.current)
      if (next === listRef.current) return
      listRef.current = next
      if (!controlled) setOwn(next)
      onValueChangeRef.current?.(next)
    },
    [controlled]
  )
  const patch = React.useCallback(
    (fileId: string, change: Partial<UploadedFile>) =>
      commit((list) => list.map((f) => (f.id === fileId ? { ...f, ...change } : f))),
    [commit]
  )

  // What only this instance knows: the bytes behind each local id (for Retry
  // and thumbnails), the running uploads, and the queue waiting for a slot.
  const sources = React.useRef(new Map<string, File>())
  const localIds = React.useRef(new Set<string>())
  const controllers = React.useRef(new Map<string, AbortController>())
  const queue = React.useRef<string[]>([])
  const active = React.useRef(0)
  const idPrefix = React.useId()
  const counter = React.useRef(0)

  const [announcement, setAnnouncement] = React.useState("")
  // Messages from one tick, such as three uploads starting at once, are read
  // out together rather than each replacing the last.
  const said = React.useRef<string[]>([])
  const say = React.useCallback((message: string) => {
    said.current.push(message)
    if (said.current.length > 1) return
    queueMicrotask(() => {
      setAnnouncement(said.current.join(". "))
      said.current = []
    })
  }, [])
  const [rejections, setRejections] = React.useState<string[]>([])
  const [removing, setRemoving] = React.useState<Record<string, boolean>>({})
  const [removeErrors, setRemoveErrors] = React.useState<Record<string, string>>({})
  const [pageDrag, setPageDrag] = React.useState(false)
  const [over, setOver] = React.useState(false)

  const inputRef = React.useRef<HTMLInputElement>(null)
  const zoneRef = React.useRef<HTMLButtonElement>(null)
  const setZoneRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      zoneRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLButtonElement | null>).current = node
    },
    [ref]
  )

  const fileName = (fileId: string) => listRef.current.find((f) => f.id === fileId)?.name ?? ""

  const pumpRef = React.useRef<() => void>(() => {})
  const start = React.useCallback(
    (fileId: string) => {
      const source = sources.current.get(fileId)
      if (!source) return
      const controller = new AbortController()
      controllers.current.set(fileId, controller)
      active.current++
      patch(fileId, { status: "uploading", progress: 0, error: undefined })
      say(fillUploadLabel(labels.announceUploading, { name: source.name }))

      const live = () => !controller.signal.aborted
      const context: UploadContext = {
        signal: controller.signal,
        onProgress: (fraction) => {
          if (!live() || !Number.isFinite(fraction)) return
          patch(fileId, { progress: Math.min(1, Math.max(0, fraction)) })
        },
      }

      Promise.resolve()
        .then(() => onUploadRef.current(source, context))
        .then(
          (result) => {
            if (!live()) return
            const nextId = result && result.id ? result.id : fileId
            if (nextId !== fileId) {
              sources.current.set(nextId, source)
              sources.current.delete(fileId)
              localIds.current.delete(fileId)
            }
            commit((list) =>
              list.map((f) =>
                f.id === fileId
                  ? {
                      ...f,
                      id: nextId,
                      url: (result && result.url) || f.url,
                      status: "done",
                      progress: 1,
                      error: undefined,
                    }
                  : f
              )
            )
            say(fillUploadLabel(labels.announceDone, { name: source.name }))
          },
          (error: unknown) => {
            if (!live()) return
            const message = thrownMessage(error, labels.uploadFailed)
            patch(fileId, { status: "error", error: message, progress: undefined })
            say(fillUploadLabel(labels.announceFailed, { name: source.name, error: message }))
          }
        )
        .finally(() => {
          if (controllers.current.get(fileId) === controller) controllers.current.delete(fileId)
          active.current--
          pumpRef.current()
        })
    },
    [commit, patch, labels, say]
  )

  const pump = React.useCallback(() => {
    while (active.current < Math.max(1, concurrency) && queue.current.length) {
      const next = queue.current.shift()!
      const entry = listRef.current.find((f) => f.id === next)
      if (entry && entry.status === "uploading" && !controllers.current.has(next)) start(next)
    }
  }, [concurrency, start])
  React.useLayoutEffect(() => {
    pumpRef.current = pump
  }, [pump])

  /** Stop one upload, or take it out of the queue. */
  const abort = (fileId: string) => {
    controllers.current.get(fileId)?.abort()
    controllers.current.delete(fileId)
    queue.current = queue.current.filter((q) => q !== fileId)
  }

  const forget = (fileId: string) => {
    abort(fileId)
    sources.current.delete(fileId)
    localIds.current.delete(fileId)
  }

  const add = (picked: File[]) => {
    if (disabled || picked.length === 0) return
    const refused: string[] = []
    const accepted: File[] = []
    let count = multiple ? listRef.current.length : 0
    for (const file of picked) {
      const reason = rejectionFor(file, { accept, maxSize, locale, labels })
      if (reason) {
        refused.push(reason)
      } else if (!multiple && accepted.length >= 1) {
        refused.push(fillUploadLabel(labels.rejectedCount, { name: file.name, max: 1 }))
      } else if (multiple && maxFiles !== undefined && count >= maxFiles) {
        refused.push(fillUploadLabel(labels.rejectedCount, { name: file.name, max: maxFiles }))
      } else {
        accepted.push(file)
        count++
      }
    }

    setRejections(refused)
    for (const reason of refused) say(reason)
    if (!accepted.length) return

    const entries: UploadedFile[] = accepted.map((file) => {
      const fileId = `${idPrefix}-${++counter.current}`
      sources.current.set(fileId, file)
      localIds.current.add(fileId)
      return { id: fileId, name: file.name, size: file.size, type: file.type, status: "uploading" }
    })

    if (multiple) {
      commit((list) => [...list, ...entries])
    } else {
      for (const f of listRef.current) forget(f.id)
      commit(() => entries)
    }
    queue.current.push(...entries.map((e) => e.id))
    pump()
  }

  const cancel = (fileId: string) => {
    const label = fileName(fileId)
    forget(fileId)
    commit((list) => list.filter((f) => f.id !== fileId))
    say(fillUploadLabel(labels.announceCancelled, { name: label }))
  }

  const retry = (fileId: string) => {
    if (!sources.current.has(fileId)) return
    patch(fileId, { status: "uploading", progress: undefined, error: undefined })
    queue.current.push(fileId)
    pump()
  }

  const remove = async (fileId: string) => {
    const file = listRef.current.find((f) => f.id === fileId)
    if (!file) return
    if (file.status === "done" && onRemove) {
      setRemoving((r) => ({ ...r, [fileId]: true }))
      setRemoveErrors(({ [fileId]: _, ...rest }) => rest)
      try {
        await onRemove(file)
      } catch (error) {
        const message = fillUploadLabel(labels.removeFailed, {
          name: file.name,
          error: thrownMessage(error, labels.uploadFailed),
        })
        setRemoveErrors((e) => ({ ...e, [fileId]: message }))
        say(message)
        return
      } finally {
        setRemoving(({ [fileId]: _, ...rest }) => rest)
      }
    }
    forget(fileId)
    commit((list) => list.filter((f) => f.id !== fileId))
    say(fillUploadLabel(labels.announceRemoved, { name: file.name }))
  }

  // Abort whatever is still running when the component goes.
  React.useEffect(() => {
    const running = controllers.current
    return () => {
      for (const controller of running.values()) controller.abort()
      running.clear()
    }
  }, [])

  // Thumbnails: an object URL per image file in the list, revoked when the
  // file leaves the list or the component unmounts.
  const thumbRef = React.useRef(new Map<string, string>())
  const [thumbs, setThumbs] = React.useState<Record<string, string>>({})
  React.useEffect(() => {
    const map = thumbRef.current
    let changed = false
    const ids = new Set(files.map((f) => f.id))
    for (const [key, url] of map) {
      if (!ids.has(key)) {
        URL.revokeObjectURL(url)
        map.delete(key)
        changed = true
      }
    }
    for (const f of files) {
      const source = sources.current.get(f.id)
      if (!map.has(f.id) && source && source.type.startsWith("image/")) {
        map.set(f.id, URL.createObjectURL(source))
        changed = true
      }
    }
    if (changed) setThumbs(Object.fromEntries(map))
  }, [files])
  React.useEffect(() => {
    const map = thumbRef.current
    return () => {
      for (const url of map.values()) URL.revokeObjectURL(url)
      map.clear()
    }
  }, [])

  // Dragging files over the page highlights the drop area, and a drop that
  // misses it is swallowed instead of opening the file in the tab.
  React.useEffect(() => {
    if (variant !== "dropzone" || disabled) return
    let depth = 0
    const carriesFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files")
    const onEnter = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      depth++
      setPageDrag(true)
    }
    const onLeave = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      depth = Math.max(0, depth - 1)
      if (depth === 0) setPageDrag(false)
    }
    const onOver = (event: DragEvent) => {
      if (!carriesFiles(event)) return
      event.preventDefault()
      const zone = zoneRef.current
      if (event.dataTransfer && !(zone && event.target instanceof Node && zone.contains(event.target))) {
        event.dataTransfer.dropEffect = "none"
      }
    }
    const onDrop = (event: DragEvent) => {
      depth = 0
      setPageDrag(false)
      setOver(false)
      if (carriesFiles(event)) event.preventDefault()
    }
    window.addEventListener("dragenter", onEnter)
    window.addEventListener("dragleave", onLeave)
    window.addEventListener("dragover", onOver)
    window.addEventListener("drop", onDrop)
    return () => {
      window.removeEventListener("dragenter", onEnter)
      window.removeEventListener("dragleave", onLeave)
      window.removeEventListener("dragover", onOver)
      window.removeEventListener("drop", onDrop)
    }
  }, [variant, disabled])

  const browse = () => {
    if (!disabled) inputRef.current?.click()
  }

  const types = describeAccept(accept, labels, locale)
  const limit = maxSize !== undefined ? formatFileSize(maxSize, locale) : ""
  const hintText =
    types && limit
      ? fillUploadLabel(labels.hintTypesAndSize, { types, size: limit })
      : types
        ? fillUploadLabel(labels.hintTypes, { types })
        : limit
          ? fillUploadLabel(labels.hintSize, { size: limit })
          : ""
  // A list of types can open the hint ("images, up to 2 MB"), so capitalise it.
  const hint = hintText.charAt(0).toLocaleUpperCase(locale) + hintText.slice(1)
  const baseId = React.useId()
  const hintId = `${baseId}-hint`
  const rejectionsId = `${baseId}-rejections`
  const describedBy =
    [ariaDescribedBy, hint && hintId, rejections.length > 0 && rejectionsId].filter(Boolean).join(" ") ||
    undefined
  const invalid = ariaInvalid ?? (rejections.length > 0 ? true : undefined)
  const pasteImages = acceptsImages(accept)

  const controlProps = {
    id,
    ref: setZoneRef,
    onBlur,
    disabled,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": describedBy,
    "aria-invalid": invalid,
  }

  const nativeInput = (
    <input
      ref={inputRef}
      type="file"
      hidden
      tabIndex={-1}
      accept={accept?.join(",")}
      multiple={multiple}
      disabled={disabled}
      onChange={(event) => {
        add(Array.from(event.currentTarget.files ?? []))
        event.currentTarget.value = ""
      }}
    />
  )

  const hiddenInputs = name
    ? files
        .filter((f) => f.status === "done")
        .map((f) => {
          const posted = localIds.current.has(f.id) ? f.url : f.id
          return posted ? <input key={f.id} type="hidden" name={name} value={posted} /> : null
        })
    : null

  const status = (
    <div role="status" className="sr-only">
      {announcement}
    </div>
  )

  const refusedList =
    rejections.length > 0 ? (
      <ul id={rejectionsId} data-slot="file-upload-rejections" className="grid gap-1 text-sm text-destructive">
        {rejections.map((message, i) => (
          <li key={i}>{message}</li>
        ))}
      </ul>
    ) : null

  if (avatar) {
    const file = files[0]
    const image = file ? (thumbs[file.id] ?? file.url) : undefined
    const uploading = file?.status === "uploading"
    const removeError = file ? removeErrors[file.id] : undefined
    return (
      <div data-slot="file-upload" data-variant="avatar" className={cn("grid gap-3", className)}>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar className="size-16" data-slot="file-upload-avatar">
            {image ? <AvatarImage src={image} alt="" /> : null}
            <AvatarFallback className="text-base">
              {avatarFallback ?? <UserIcon aria-hidden className="size-6" />}
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={browse} {...controlProps}>
                <UploadIcon aria-hidden />
                {file && file.status !== "error" ? labels.avatarReplace : labels.avatarUpload}
              </Button>
              {file && uploading ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => cancel(file.id)} aria-label={fillUploadLabel(labels.cancel, { name: file.name })}>
                  <XIcon aria-hidden />
                  {labels.avatarCancel}
                </Button>
              ) : null}
              {file && file.status === "error" && sources.current.has(file.id) ? (
                <Button type="button" variant="ghost" size="sm" onClick={() => retry(file.id)} aria-label={fillUploadLabel(labels.retry, { name: file.name })}>
                  <RotateCcwIcon aria-hidden />
                  {labels.avatarRetry}
                </Button>
              ) : null}
              {file && !uploading ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled || removing[file.id]}
                  onClick={() => void remove(file.id)}
                >
                  {labels.avatarRemove}
                </Button>
              ) : null}
            </div>
            {hint ? (
              <p id={hintId} className="text-xs text-muted-foreground">
                {hint}
              </p>
            ) : null}
            {uploading ? (
              <div className="flex items-center gap-2">
                <Progress
                  value={file.progress === undefined ? null : file.progress * 100}
                  aria-label={file.name}
                  className="h-1.5 w-32"
                />
                <span className="text-xs text-muted-foreground tabular-nums">
                  {file.progress === undefined
                    ? labels.waiting
                    : fillUploadLabel(labels.progress, { percent: percentFormat(locale).format(file.progress) })}
                </span>
              </div>
            ) : null}
            {file?.status === "error" && file.error ? (
              <p className="text-sm text-destructive">{file.error}</p>
            ) : null}
            {removeError ? <p className="text-sm text-destructive">{removeError}</p> : null}
            {refusedList}
          </div>
        </div>
        {nativeInput}
        {hiddenInputs}
        {status}
      </div>
    )
  }

  const list =
    files.length > 0 ? (
      <ul aria-label={labels.list} data-slot="file-upload-list" className="grid gap-2">
        {files.map((file) => (
          <FileRow
            key={file.id}
            file={file}
            thumb={thumbs[file.id] ?? (file.url && file.type.startsWith("image/") ? file.url : undefined)}
            labels={labels}
            locale={locale}
            disabled={disabled}
            removing={!!removing[file.id]}
            removeError={removeErrors[file.id]}
            canRetry={sources.current.has(file.id)}
            onCancel={() => cancel(file.id)}
            onRetry={() => retry(file.id)}
            onRemove={() => void remove(file.id)}
          />
        ))}
      </ul>
    ) : null

  if (variant === "button") {
    return (
      <div data-slot="file-upload" data-variant="button" className={cn("grid gap-3", className)}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Button type="button" variant="outline" onClick={browse} {...controlProps}>
            <UploadIcon aria-hidden />
            {multiple ? labels.button : labels.buttonSingle}
          </Button>
          {hint ? (
            <span id={hintId} className="text-xs text-muted-foreground">
              {hint}
            </span>
          ) : null}
        </div>
        {refusedList}
        {list}
        {nativeInput}
        {hiddenInputs}
        {status}
      </div>
    )
  }

  const drag = over ? "over" : pageDrag ? "page" : undefined
  return (
    <div data-slot="file-upload" data-variant="dropzone" className={cn("grid gap-3", className)}>
      <button
        type="button"
        data-slot="file-upload-dropzone"
        data-drag={drag}
        onClick={browse}
        onDragEnter={(event) => {
          if (disabled) return
          event.preventDefault()
          setOver(true)
        }}
        onDragOver={(event) => {
          if (disabled) return
          event.preventDefault()
          event.dataTransfer.dropEffect = "copy"
          setOver(true)
        }}
        onDragLeave={(event) => {
          const next = event.relatedTarget
          if (next instanceof Node && event.currentTarget.contains(next)) return
          setOver(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          setPageDrag(false)
          add(Array.from(event.dataTransfer.files))
        }}
        onPaste={(event) => {
          if (!pasteImages) return
          const pasted = Array.from(event.clipboardData.files).filter((f) => f.type.startsWith("image/"))
          if (!pasted.length) return
          event.preventDefault()
          add(pasted)
        }}
        {...controlProps}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-input px-6 py-8 text-center text-sm transition-[color,background-color,border-color,box-shadow] outline-none",
          "hover:bg-accent/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
          "data-[drag=page]:border-brand data-[drag=over]:border-brand data-[drag=over]:bg-accent data-[drag=over]:text-accent-foreground",
          "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
        )}
      >
        <span
          aria-hidden
          className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground [&_svg]:size-5"
        >
          <UploadIcon />
        </span>
        <span className="font-medium">
          {over ? labels.dropzoneActive : multiple ? labels.dropzone : labels.dropzoneSingle}
        </span>
        {hint ? (
          <span id={hintId} aria-hidden className="text-xs text-muted-foreground">
            {hint}
          </span>
        ) : null}
      </button>
      {refusedList}
      {list}
      {nativeInput}
      {hiddenInputs}
      {status}
    </div>
  )
}

function FileRow({
  file,
  thumb,
  labels,
  locale,
  disabled,
  removing,
  removeError,
  canRetry,
  onCancel,
  onRetry,
  onRemove,
}: {
  file: UploadedFile
  thumb?: string
  labels: FileUploadLabels
  locale: string
  disabled: boolean
  removing: boolean
  removeError?: string
  canRetry: boolean
  onCancel: () => void
  onRetry: () => void
  onRemove: () => void
}) {
  const named = (template: string) => fillUploadLabel(template, { name: file.name })
  const Icon = file.type.startsWith("image/") ? ImageIcon : FileIcon
  return (
    <li
      data-slot="file-upload-item"
      data-status={file.status}
      className="flex items-center gap-3 rounded-lg border border-border p-2 pr-1 data-[status=error]:border-destructive"
    >
      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground [&_svg]:size-5">
        {thumb ? <img src={thumb} alt="" className="size-full object-cover" /> : <Icon aria-hidden />}
      </span>
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex min-w-0 items-baseline justify-between gap-2">
          <span className="truncate text-sm font-medium">{file.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {formatFileSize(file.size, locale)}
          </span>
        </div>
        {file.status === "uploading" ? (
          <div className="flex items-center gap-2">
            <Progress value={file.progress === undefined ? null : file.progress * 100} aria-label={file.name} className="h-1.5" />
            <span className="w-10 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
              {file.progress === undefined
                ? labels.waiting
                : fillUploadLabel(labels.progress, { percent: percentFormat(locale).format(file.progress) })}
            </span>
          </div>
        ) : null}
        {file.status === "error" && file.error ? (
          <p className="text-xs text-destructive">{file.error}</p>
        ) : null}
        {removeError ? <p className="text-xs text-destructive">{removeError}</p> : null}
      </div>
      <div className="flex shrink-0 items-center">
        {file.status === "uploading" ? (
          <IconButton label={named(labels.cancel)} onClick={onCancel}>
            <XIcon />
          </IconButton>
        ) : null}
        {file.status === "error" && canRetry ? (
          <IconButton label={named(labels.retry)} onClick={onRetry} disabled={disabled}>
            <RotateCcwIcon />
          </IconButton>
        ) : null}
        {file.status !== "uploading" ? (
          <IconButton label={named(labels.remove)} onClick={onRemove} disabled={disabled || removing}>
            <XIcon />
          </IconButton>
        ) : null}
      </div>
    </li>
  )
}

export { FileUpload }
