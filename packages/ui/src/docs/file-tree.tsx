"use client"

import * as React from "react"
import { ChevronRightIcon, FileIcon, FolderIcon, FolderOpenIcon } from "lucide-react"

import { cn } from "../lib/utils"

/**
 * A project-structure diagram.
 *
 * ```mdx
 * <FileTree>
 *   <Folder name="app" defaultOpen>
 *     <File name="layout.tsx" note="imports the stylesheet" />
 *     <File name="page.tsx" />
 *   </Folder>
 *   <File name="next.config.ts" highlight />
 * </FileTree>
 * ```
 *
 * Rendered as a real `ul`/`li` tree with `role="tree"`, so a screen reader
 * announces the nesting rather than reading a wall of filenames.
 */
function FileTree({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="file-tree"
      className={cn(
        "border-border bg-surface-sunken my-6 overflow-hidden rounded-lg border p-3 font-mono text-[13px]",
        className
      )}
      {...props}
    >
      <ul role="tree" className="m-0 list-none p-0">
        {children}
      </ul>
    </div>
  )
}

export type FolderProps = Omit<React.ComponentProps<"li">, "title"> & {
  name: React.ReactNode
  /** Start expanded. Default false. */
  defaultOpen?: boolean
  /** Grey it out — "this is where your code goes, not ours". */
  muted?: boolean
}

/** A collapsible directory. */
function Folder({ className, name, defaultOpen = false, muted, children, ...props }: FolderProps) {
  const [open, setOpen] = React.useState(defaultOpen)

  return (
    <li role="treeitem" aria-expanded={open} className={cn("list-none", className)} {...props}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "hover:bg-accent focus-visible:ring-ring flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
          muted && "text-muted-foreground"
        )}
      >
        <ChevronRightIcon
          className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-90")}
          aria-hidden
        />
        {open ? (
          <FolderOpenIcon className="text-brand size-4 shrink-0" aria-hidden />
        ) : (
          <FolderIcon className="text-brand size-4 shrink-0" aria-hidden />
        )}
        <span className="truncate">{name}</span>
      </button>
      {open ? (
        <ul role="group" className="border-border m-0 ml-[1.1rem] list-none border-l pl-3">
          {children}
        </ul>
      ) : null}
    </li>
  )
}

export type FileProps = Omit<React.ComponentProps<"li">, "title"> & {
  name: React.ReactNode
  /** A short trailing comment — what the file is for. */
  note?: React.ReactNode
  /** Mark the file this section is about. */
  highlight?: boolean
  muted?: boolean
}

/** A leaf file. */
function File({ className, name, note, highlight, muted, ...props }: FileProps) {
  return (
    <li
      role="treeitem"
      className={cn(
        "flex items-center gap-1.5 rounded px-1.5 py-1 pl-[1.35rem]",
        highlight && "bg-primary/10 text-brand",
        muted && "text-muted-foreground",
        className
      )}
      {...props}
    >
      <FileIcon className="text-muted-foreground size-4 shrink-0" aria-hidden />
      <span className="truncate">{name}</span>
      {note ? (
        <span className="text-muted-foreground truncate text-xs"># {note}</span>
      ) : null}
    </li>
  )
}

export { File, FileTree, Folder }
