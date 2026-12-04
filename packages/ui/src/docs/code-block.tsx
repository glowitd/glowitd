"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, FileIcon, TerminalIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard"

export type CodeBlockProps = React.ComponentProps<"figure"> & {
  /** Shown in the header bar — a path, or a command's shell name. */
  filename?: React.ReactNode
  /** Language label, shown when there is no filename. */
  lang?: string
  /**
   * The raw source, used for the copy button. When you render pre-highlighted
   * Shiki markup as children, pass this too — otherwise copy would take the
   * text content, complete with line numbers.
   */
  code?: string
  /** Hide the copy button. Default false. */
  noCopy?: boolean
  /** Render line numbers down the gutter. */
  lineNumbers?: boolean
  /** Cap the height and scroll. Give a Tailwind max-height, e.g. "max-h-80". */
  maxHeight?: string
  /** Render the header as a terminal rather than a file. */
  terminal?: boolean
}

/**
 * The chrome around a code sample: a header bar with the filename, a copy
 * button, and a scrolling body.
 *
 * It does **not** highlight anything. Highlighting is Shiki's job, at build
 * time, in the MDX pipeline — pass the resulting `<pre>` as children:
 *
 * ```tsx
 * <CodeBlock filename="app/layout.tsx" code={raw}>
 *   <div dangerouslySetInnerHTML={{ __html: highlighted }} />
 * </CodeBlock>
 * ```
 *
 * With plain text children it still works, just unhighlighted — useful for
 * shell commands, where highlighting adds nothing.
 *
 * To highlight a *line*, add `data-highlighted-line` to it in the Shiki
 * transformer; the styling for that lives in `@glowitd/ui/fumadocs.css`.
 */
function CodeBlock({
  className,
  filename,
  lang,
  code,
  noCopy = false,
  lineNumbers = false,
  maxHeight,
  terminal = false,
  children,
  ...props
}: CodeBlockProps) {
  const { copied, copy } = useCopyToClipboard()
  const bodyRef = React.useRef<HTMLDivElement>(null)

  function handleCopy() {
    // Prefer the raw source; fall back to whatever is rendered.
    void copy(code ?? bodyRef.current?.textContent ?? "")
  }

  const header = filename ?? (lang ? <span className="font-mono">{lang}</span> : null)

  return (
    <figure
      data-slot="code-block"
      className={cn(
        "border-border bg-surface-sunken group relative my-6 overflow-hidden rounded-lg border",
        className
      )}
      {...props}
    >
      {header ? (
        <figcaption className="border-border text-muted-foreground flex h-10 items-center gap-2 border-b px-4 font-mono text-xs">
          {terminal ? (
            <TerminalIcon className="size-3.5 shrink-0" aria-hidden />
          ) : (
            <FileIcon className="size-3.5 shrink-0" aria-hidden />
          )}
          <span className="truncate">{header}</span>
        </figcaption>
      ) : null}

      {!noCopy ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handleCopy}
          aria-label={copied ? "Copied" : "Copy code"}
          className={cn(
            "absolute right-2 z-10 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100",
            header ? "top-1.5" : "top-2"
          )}
        >
          {copied ? <CheckIcon className="text-success" /> : <CopyIcon />}
        </Button>
      ) : null}

      <div
        ref={bodyRef}
        className={cn(
          "overflow-x-auto text-[13px] leading-relaxed",
          // Shiki emits its own <pre>; strip the margin and background it brings
          // so the figure's surface shows through.
          "[&_pre]:!bg-transparent [&_pre]:m-0 [&_pre]:p-4",
          // Inside prose, Typography's inline-code chip (`.prose :where(code)`:
          // background, border, padding, radius) also matches the <code> in the
          // <pre>. That <code> is display: inline, so the chip paints once per
          // line box. Fumadocs' plugin has no `pre code` reset, so do it here,
          // whichever Typography plugin the app registered.
          "[&_pre_code]:rounded-none [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
          "[&_pre_code]:[font-size:inherit] [&_pre_code]:[font-weight:inherit]",
          "[&_code]:font-mono",
          lineNumbers && [
            "[&_code]:grid [&_code]:[counter-reset:line]",
            "[&_.line]:before:text-muted-foreground/60 [&_.line]:before:mr-4 [&_.line]:before:inline-block",
            "[&_.line]:before:w-4 [&_.line]:before:text-right [&_.line]:before:[counter-increment:line]",
            "[&_.line]:before:content-[counter(line)]",
          ],
          // A highlighted line gets a lime rail and a tinted row.
          "[&_.line[data-highlighted-line]]:bg-primary/8 [&_.line[data-highlighted-line]]:border-primary [&_.line[data-highlighted-line]]:-mx-4 [&_.line[data-highlighted-line]]:border-l-2 [&_.line[data-highlighted-line]]:px-[calc(1rem-2px)]",
          maxHeight
        )}
      >
        {typeof children === "string" ? (
          <pre>
            <code>{children}</code>
          </pre>
        ) : (
          children
        )}
      </div>
    </figure>
  )
}

export { CodeBlock }
