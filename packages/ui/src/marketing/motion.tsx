"use client"

import * as React from "react"
import { motion, useReducedMotion, type Variants } from "motion/react"

import { cn } from "../lib/utils"

/**
 * These are the only client components in the marketing layer. Every block is a
 * Server Component that composes them, so a marketing page ships almost no JS.
 *
 * All three honour `prefers-reduced-motion`: when the visitor asks for less
 * motion, content renders immediately with no transform.
 *
 * A caveat worth knowing: an entrance animation necessarily server-renders at
 * `opacity: 0` and only becomes visible once JavaScript runs. That is fine
 * below the fold, but never wrap your LCP element (a hero headline) in one —
 * pass `disabled` instead. `GlowProvider` also ships a `<noscript>` rule that
 * forces every one of these visible when scripts never run at all.
 */

type Direction = "up" | "down" | "left" | "right" | "none"

/**
 * Which element to render. Use it to keep semantics intact — a staggered list
 * should still be a real `<ol>`/`<li>`, not a pile of divs.
 */
export type MotionTag = "div" | "section" | "article" | "ul" | "ol" | "li" | "span"

const OFFSET: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: 24 },
  down: { x: 0, y: -24 },
  left: { x: 24, y: 0 },
  right: { x: -24, y: 0 },
  none: { x: 0, y: 0 },
}

export type RevealProps = React.ComponentProps<"div"> & {
  /** Seconds to wait before starting. Use to hand-stagger a few siblings. */
  delay?: number
  /** Where the element travels in from. Default "up". */
  from?: Direction
  /** Animate only the first time it enters the viewport. Default true. */
  once?: boolean
  /** Rendered element. Default "div". */
  as?: MotionTag
  /**
   * Render the children plainly, with no animation and no `opacity: 0` in the
   * server-rendered HTML. Use for anything above the fold.
   */
  disabled?: boolean
}

/**
 * Fade and rise an element as it scrolls into view.
 *
 * ```tsx
 * <Reveal><h2>Consolidate the estate</h2></Reveal>
 * <Reveal delay={0.1}><p>…</p></Reveal>
 * ```
 */
export function Reveal({
  className,
  children,
  delay = 0,
  from = "up",
  once = true,
  as = "div",
  disabled = false,
  ...props
}: RevealProps) {
  const reduced = useReducedMotion()
  const offset = OFFSET[from]
  const Tag = as as "div"
  const Motion = motion[as] as typeof motion.div

  if (disabled || reduced) {
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    )
  }

  return (
    <Motion
      data-slot="reveal"
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount: 0.2, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </Motion>
  )
}

const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}

const staggerChild: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

/**
 * Reveal a list of children one after another. Wrap each child in
 * `<StaggerItem>`; anything not wrapped simply appears with the group.
 *
 * ```tsx
 * <Stagger className="grid gap-6 sm:grid-cols-3">
 *   {features.map((f) => (
 *     <StaggerItem key={f.title}><FeatureCard {...f} /></StaggerItem>
 *   ))}
 * </Stagger>
 * ```
 */
export function Stagger({
  className,
  children,
  once = true,
  as = "div",
  disabled = false,
  ...props
}: React.ComponentProps<"div"> & { once?: boolean; as?: MotionTag; disabled?: boolean }) {
  const reduced = useReducedMotion()
  const Tag = as as "div"
  const Motion = motion[as] as typeof motion.div

  if (disabled || reduced) {
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    )
  }

  return (
    <Motion
      data-slot="stagger"
      className={className}
      variants={staggerParent}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount: 0.15, margin: "0px 0px -80px 0px" }}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </Motion>
  )
}

/** One child of a `Stagger`. Must be a direct descendant to inherit the timing. */
export function StaggerItem({
  className,
  children,
  as = "div",
  disabled = false,
  ...props
}: React.ComponentProps<"div"> & { as?: MotionTag; disabled?: boolean }) {
  const reduced = useReducedMotion()
  const Tag = as as "div"
  const Motion = motion[as] as typeof motion.div

  if (disabled || reduced) {
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    )
  }

  return (
    <Motion
      data-slot="stagger-item"
      className={cn(className)}
      variants={staggerChild}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </Motion>
  )
}
