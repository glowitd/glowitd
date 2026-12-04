"use client"

import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Button } from "../components/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/tabs"
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard"

export type PackageManager = "pnpm" | "npm" | "yarn" | "bun"

const MANAGERS: PackageManager[] = ["pnpm", "npm", "yarn", "bun"]

/** How each manager spells the three commands people actually paste. */
const COMMANDS: Record<PackageManager, { add: string; run: string; exec: string }> = {
  pnpm: { add: "pnpm add", run: "pnpm", exec: "pnpm dlx" },
  npm: { add: "npm install", run: "npm run", exec: "npx" },
  yarn: { add: "yarn add", run: "yarn", exec: "yarn dlx" },
  bun: { add: "bun add", run: "bun run", exec: "bunx" },
}

export type InstallCommandProps = Omit<React.ComponentProps<"div">, "children"> & {
  /**
   * What comes after the verb — "@glowitd/ui", or "shadcn@latest add button".
   */
  children?: never
  packages: string
  /**
   * "add"  — install a dependency. Default.
   * "exec" — run a one-off binary (npx / pnpm dlx / bunx).
   * "run"  — run a package script.
   */
  type?: "add" | "run" | "exec"
  /** Flags appended to every variant, e.g. "-D". */
  flags?: string
  /**
   * Which tab opens first. Default "npm" — what `create-next-app` users most
   * likely have.
   */
  defaultManager?: PackageManager
  /** Limit the tabs shown. Default: all four. */
  managers?: PackageManager[]
}

/**
 * The install snippet, in every package manager, with a copy button.
 *
 * ```tsx
 * <InstallCommand packages="@glowitd/ui" />
 * <InstallCommand type="exec" packages="shadcn@latest add https://…/r/button.json" />
 * ```
 *
 * One component instead of four hand-written code blocks that drift apart the
 * first time a package name changes.
 *
 * Every variant is in the server-rendered HTML, so crawlers, agents, in-page find
 * and readers without JavaScript see all four. Inactive panels carry `hidden`,
 * which removes them from layout and the accessibility tree.
 */
function InstallCommand({
  className,
  packages,
  type = "add",
  flags,
  defaultManager = "npm",
  managers = MANAGERS,
  ...props
}: InstallCommandProps) {
  const { copied, copy } = useCopyToClipboard()
  const [active, setActive] = React.useState<PackageManager>(
    managers.includes(defaultManager) ? defaultManager : managers[0]
  )

  const commandFor = (manager: PackageManager) =>
    [COMMANDS[manager][type], packages, flags].filter(Boolean).join(" ")

  return (
    <div
      data-slot="install-command"
      className={cn(
        "border-border bg-surface-sunken relative my-6 overflow-hidden rounded-lg border",
        className
      )}
      {...props}
    >
      <Tabs value={active} onValueChange={(value) => setActive(value as PackageManager)}>
        <div className="border-border flex items-center justify-between border-b pr-2">
          <TabsList className="h-10 gap-0 rounded-none border-0 bg-transparent p-0">
            {managers.map((manager) => (
              <TabsTrigger
                key={manager}
                value={manager}
                className="data-[state=active]:border-primary data-[state=active]:bg-transparent h-10 rounded-none border-0 border-b-2 border-transparent px-4 font-mono text-xs data-[state=active]:shadow-none"
              >
                {manager}
              </TabsTrigger>
            ))}
          </TabsList>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => void copy(commandFor(active))}
            aria-label={copied ? "Copied" : "Copy command"}
          >
            {copied ? <CheckIcon className="text-success" /> : <CopyIcon />}
          </Button>
        </div>

        {managers.map((manager) => (
          <TabsContent
            key={manager}
            value={manager}
            // Radix only renders the active panel's children. Mount every panel
            // so all variants reach the HTML, and hide the inactive ones.
            forceMount
            hidden={manager !== active}
            className="mt-0"
          >
            {/* Focusable so a keyboard user can scroll a command wider than the
                screen; a scroll region nobody can reach hides the end of it. */}
            <pre
              tabIndex={0}
              className="focus-visible:ring-ring overflow-x-auto p-4 font-mono text-[13px] focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
            >
              <code>{commandFor(manager)}</code>
            </pre>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

export { InstallCommand, MANAGERS }
