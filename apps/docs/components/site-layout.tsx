"use client"

import type { ComponentProps } from "react"
import { HomeLayout, type HomeLayoutProps } from "fumadocs-ui/layouts/home"
import { cn } from "@glowitd/ui"

/**
 * Fumadocs' home layout container, as a `<div>` instead of a `<main>`.
 *
 * The stock container is a `<main>` that also holds the site header, and every
 * page renders its own `<main>` inside it: two nested main landmarks, the
 * outer one swallowing the navigation. With this container the page's own
 * `<main id="main-content">` is the only one. Classes and id match the stock
 * container, which Fumadocs' CSS targets.
 */
function Container(props: ComponentProps<"main">) {
  return (
    <div
      id="nd-home-layout"
      {...(props as ComponentProps<"div">)}
      className={cn("flex flex-1 flex-col [--fd-layout-width:1400px]", props.className)}
    />
  )
}

/**
 * The layout for every page outside the docs: home, blog and changelog.
 * Use it instead of `HomeLayout`, and give the page a `<main id="main-content">`,
 * which the skip link targets.
 */
export function SiteLayout({ slots, ...props }: HomeLayoutProps) {
  return <HomeLayout {...props} slots={{ ...slots, container: Container }} />
}
