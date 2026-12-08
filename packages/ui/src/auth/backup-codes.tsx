"use client"

import * as React from "react"
import { DownloadIcon, TriangleAlertIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Alert, AlertDescription } from "../components/alert"
import { Button } from "../components/button"
import { Checkbox } from "../components/checkbox"
import { CopyButton } from "../components/copy-button"
import { Label } from "../components/label"

export type BackupCodesProps = React.ComponentProps<"div"> & {
  /** The codes, as the server returned them. */
  codes: string[]
  /** The name of the downloaded file. Default `"backup-codes.txt"`. */
  filename?: string
  /**
   * Shows an "I have saved these codes" checkbox and a "Done" button, which
   * stays disabled until the box is ticked. Called when "Done" is pressed.
   */
  onDone?: () => void
}

/**
 * Two-factor backup codes, shown once: the list in two columns of the mono
 * font, "Copy all", "Download" (a `.txt` file), and a warning that each code
 * works once and will not be shown again.
 *
 * ```tsx
 * <BackupCodes
 *   codes={["k3Fq9-x2PaL", "Ab7Kd-9QmZt"]}
 *   filename="acme-backup-codes.txt"
 *   onDone={() => setStep("finished")}
 * />
 * ```
 *
 * Pass `onDone` in a setup flow, so the person has to confirm they saved the
 * codes before moving on. The codes are never stored by this component: once
 * it unmounts they are gone, so do not store or log them yourself either.
 */
function BackupCodes({
  className,
  codes,
  filename = "backup-codes.txt",
  onDone,
  ...props
}: BackupCodesProps) {
  const [saved, setSaved] = React.useState(false)
  const checkboxId = React.useId()
  const text = codes.join("\n")

  function download() {
    const url = URL.createObjectURL(new Blob([`${text}\n`], { type: "text/plain" }))
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div data-slot="backup-codes" className={cn("flex flex-col gap-4", className)} {...props}>
      {/* Full-strength ink: the variant's 90% description fails AA on its tint in light mode. */}
      <Alert variant="warning" className="*:data-[slot=alert-description]:text-warning">
        <TriangleAlertIcon aria-hidden="true" />
        <AlertDescription>
          Each code works once. Save them somewhere safe now, such as a password manager: they
          will not be shown again.
        </AlertDescription>
      </Alert>

      <ul
        aria-label="Backup codes"
        className="bg-muted text-foreground grid grid-cols-2 gap-x-6 gap-y-2 rounded-md border px-4 py-3 font-mono text-sm"
      >
        {codes.map((code) => (
          <li key={code} className="tracking-wide">
            {code}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        <CopyButton value={text} variant="outline" copiedLabel="Backup codes copied">
          Copy all
        </CopyButton>
        <Button type="button" variant="outline" size="sm" onClick={download}>
          <DownloadIcon aria-hidden="true" />
          Download
        </Button>
      </div>

      {onDone ? (
        <div className="flex flex-col gap-4 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Checkbox
              id={checkboxId}
              checked={saved}
              onCheckedChange={(checked) => setSaved(checked === true)}
            />
            <Label htmlFor={checkboxId} className="font-normal">
              I have saved these codes
            </Label>
          </div>
          <Button type="button" size="sm" disabled={!saved} onClick={onDone}>
            Done
          </Button>
        </div>
      ) : null}
    </div>
  )
}

export { BackupCodes }
