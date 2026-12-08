import {
  AppShell,
  DropdownMenuItem,
  DropdownMenuSeparator,
  ThemeToggle,
  UserMenu,
  WorkspaceSwitcher,
} from "@glowitd/ui"
import { BookOpenIcon, LogOutIcon, SettingsIcon, UserIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { LayoutPicker } from "../layout-picker"
import { LAYOUTS, href, isLayout, navFor } from "../fixtures"

export const metadata: Metadata = {
  title: "App shell demo",
  description: "An application frame built from AppShell, in its three layouts: top nav, sidebar and rail.",
}

export function generateStaticParams() {
  return LAYOUTS.map((l) => ({ layout: l.value }))
}

/**
 * The whole frame of the demo app. A Server Component: `nav`, `brand` and
 * `user` are plain data and elements, so nothing here needs "use client".
 */
export default async function AppDemoLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ layout: string }>
}) {
  const { layout } = await params
  if (!isLayout(layout)) notFound()

  return (
    <AppShell
      layout={layout}
      nav={navFor(layout)}
      search
      brand={
        <WorkspaceSwitcher
          value="acme"
          workspaces={[
            { id: "acme", name: "Acme", description: "Pro", href: href(layout, "") },
            { id: "acme-labs", name: "Acme Labs", description: "Hobby", href: href(layout, "") },
            { id: "globex", name: "Globex", description: "Enterprise", href: href(layout, "") },
          ]}
        />
      }
      user={
        <UserMenu name="Sam Rivera" email="sam@acme.dev">
          <DropdownMenuItem asChild>
            <Link href={href(layout, "members")}>
              <UserIcon /> Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={href(layout, "settings")}>
              <SettingsIcon /> Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/docs/components/app-shell">
              <BookOpenIcon /> AppShell docs
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/demo/auth/sign-in">
              <LogOutIcon /> Sign out
            </Link>
          </DropdownMenuItem>
        </UserMenu>
      }
      actions={
        <>
          <LayoutPicker />
          <ThemeToggle />
        </>
      }
    >
      {children}
    </AppShell>
  )
}
