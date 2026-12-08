/**
 * `uploadWithProgress`: send one file with `XMLHttpRequest`, reporting
 * progress. Browser-only: it needs `XMLHttpRequest`, so call it from an event
 * handler or an `onUpload`, never during server rendering.
 *
 * `fetch` cannot report upload progress, which is why this uses XHR.
 */

export type UploadWithProgressOptions = {
  /**
   * The HTTP method. Default `"POST"` when `fields` is set, otherwise `"PUT"`,
   * which is what a presigned S3, R2 or GCS URL expects.
   */
  method?: string
  /**
   * Request headers. A raw-body upload sends `Content-Type: file.type` unless
   * you set `Content-Type` here; a presigned URL often signs it, so match what
   * the server signed.
   */
  headers?: Record<string, string>
  /**
   * Form fields to send before the file, as `multipart/form-data`. Setting it,
   * even to `{}`, sends a form instead of the raw file: use it for an S3
   * presigned `POST` (pass its `fields`) or a route handler that reads
   * `request.formData()`.
   */
  fields?: Record<string, string>
  /** The form field the file goes in, when `fields` is set. Default `"file"`. */
  fileField?: string
  /** Send cookies on a cross-origin request. Default `false`. */
  withCredentials?: boolean
  /** Called as bytes go out, with a fraction from 0 to 1, and with 1 on success. */
  onProgress?: (fraction: number) => void
  /** Aborting it aborts the request, and the promise rejects with the signal's reason. */
  signal?: AbortSignal
}

/** What the server sent back for a 2xx upload. */
export type UploadResponse = {
  status: number
  /** The response body as text: JSON from your route handler, XML from S3. */
  body: string
  /**
   * A response header, or `null`. Cross-origin, only the headers the storage's
   * CORS rules expose are readable, so expose `ETag` to read it.
   */
  header: (name: string) => string | null
}

/**
 * The error `uploadWithProgress` rejects with when the server answers with a
 * status outside 200 to 299. `status` and `body` are the server's answer.
 *
 * ```ts
 * try {
 *   await uploadWithProgress(url, file)
 * } catch (error) {
 *   if (error instanceof UploadError && error.status === 413) throw new Error("That file is too large.")
 *   throw error
 * }
 * ```
 */
export class UploadError extends Error {
  readonly status: number
  readonly body: string

  constructor(message: string, status: number, body: string) {
    super(message)
    this.name = "UploadError"
    this.status = status
    this.body = body
  }
}

function abortReason(signal: AbortSignal): unknown {
  return signal.reason ?? new DOMException("The upload was cancelled.", "AbortError")
}

/**
 * Upload one file to `url` with `XMLHttpRequest`, reporting progress as a
 * fraction from 0 to 1. It resolves with the response on a 2xx status, and
 * rejects with an `UploadError` naming the status on any other, with an
 * `Error` when the request does not complete, and with the signal's reason
 * when `signal` aborts.
 *
 * A presigned `PUT` (S3, R2, GCS) sends the raw file:
 *
 * ```ts
 * const onUpload = async (file: File, { onProgress, signal }: UploadContext) => {
 *   const { url, key } = await presign(file.name, file.type) // your Server Action
 *   await uploadWithProgress(url, file, { onProgress, signal })
 *   return { id: key }
 * }
 * ```
 *
 * A presigned `POST`, or a route handler reading `request.formData()`, takes
 * `fields`; the file goes last, under `fileField`:
 *
 * ```ts
 * const response = await uploadWithProgress("/api/uploads", file, { fields: {}, onProgress, signal })
 * const { id } = JSON.parse(response.body) as { id: string }
 * ```
 *
 * It never retries and never times out; `FileUpload` offers Retry and Cancel.
 * Listening for upload progress makes a cross-origin request preflighted, so
 * the storage's CORS rules must allow the method and any headers you send.
 */
export function uploadWithProgress(
  url: string | URL,
  file: Blob,
  options: UploadWithProgressOptions = {}
): Promise<UploadResponse> {
  const { fields, headers = {}, fileField = "file", withCredentials = false, onProgress, signal } = options
  const method = options.method ?? (fields ? "POST" : "PUT")

  return new Promise<UploadResponse>((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortReason(signal))
      return
    }

    const xhr = new XMLHttpRequest()
    const onAbort = () => xhr.abort()
    const settle = () => signal?.removeEventListener("abort", onAbort)

    xhr.open(method, url)
    xhr.withCredentials = withCredentials

    let body: Blob | FormData
    if (fields) {
      const form = new FormData()
      for (const [name, value] of Object.entries(fields)) form.append(name, value)
      form.append(fileField, file, file instanceof File ? file.name : "blob")
      body = form
      for (const [name, value] of Object.entries(headers)) {
        // The browser writes the multipart boundary into Content-Type itself.
        if (name.toLowerCase() !== "content-type") xhr.setRequestHeader(name, value)
      }
    } else {
      body = file
      const hasType = Object.keys(headers).some((name) => name.toLowerCase() === "content-type")
      if (!hasType && file.type) xhr.setRequestHeader("Content-Type", file.type)
      for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value)
    }

    if (onProgress) {
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable && event.total > 0) onProgress(Math.min(1, event.loaded / event.total))
      })
    }

    xhr.addEventListener("load", () => {
      settle()
      const response: UploadResponse = {
        status: xhr.status,
        body: xhr.responseText,
        header: (name) => xhr.getResponseHeader(name),
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(1)
        resolve(response)
        return
      }
      const statusText = xhr.statusText ? ` ${xhr.statusText}` : ""
      reject(
        new UploadError(
          `The server refused the upload (${xhr.status}${statusText}).`,
          xhr.status,
          xhr.responseText
        )
      )
    })
    xhr.addEventListener("error", () => {
      settle()
      reject(new Error("The upload did not reach the server. Check the connection and try again."))
    })
    xhr.addEventListener("abort", () => {
      settle()
      reject(signal ? abortReason(signal) : new DOMException("The upload was cancelled.", "AbortError"))
    })

    signal?.addEventListener("abort", onAbort, { once: true })
    xhr.send(body)
  })
}
