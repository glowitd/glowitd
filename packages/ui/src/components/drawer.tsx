"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import {
  AnimatePresence,
  MotionConfigContext,
  animate,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "motion/react"
import { Dialog as DrawerPrimitive } from "radix-ui"

import { cn } from "../lib/utils"

/**
 * A drawer is a `Dialog` that slides in from the bottom (or top) edge and can
 * be swiped away. Radix Dialog supplies the focus trap, Escape, the portal and
 * the title and description wiring; `motion` supplies the drag and the slide.
 *
 * Its open state lives here rather than only in Radix, because the content has
 * to stay mounted while it slides out: `AnimatePresence` keeps it until the
 * exit animation ends, with Radix's own presence forced on.
 */

/** Release past this share of the drawer's height and it closes. */
const CLOSE_DISTANCE = 1 / 3
/** Or flick faster than this, in px/s, in the closing direction. */
const CLOSE_VELOCITY = 500

/** The slide: fast out of the gate, settling gently. */
const SLIDE = { type: "tween", ease: [0.32, 0.72, 0, 1], duration: 0.4 } as const
/** With reduced motion: a short fade, no travel. */
const FADE = { type: "tween", ease: "linear", duration: 0.15 } as const

type DrawerContextValue = { open: boolean }

const DrawerContext = React.createContext<DrawerContextValue | null>(null)

function useDrawerContext(part: string): DrawerContextValue {
  const context = React.useContext(DrawerContext)
  if (!context) throw new Error(`<${part}> must be used inside <Drawer>.`)
  return context
}

export type DrawerProps = React.ComponentProps<typeof DrawerPrimitive.Root>

/**
 * A panel that slides up from the bottom of the screen, and closes when it is
 * swiped down, on Escape, on a click outside or from its close button. It is
 * the phone-sized form of `Sheet` and `Dialog`, and its parts mirror `Sheet`'s,
 * so switching is a rename. Takes `open`, `defaultOpen` and `onOpenChange`.
 *
 * Always include a `DrawerTitle`: it is the drawer's accessible name, and
 * Radix warns in development when it is missing.
 *
 * ```tsx
 * <Drawer>
 *   <DrawerTrigger asChild>
 *     <Button variant="outline">Share</Button>
 *   </DrawerTrigger>
 *   <DrawerContent>
 *     <DrawerHeader>
 *       <DrawerTitle>Share project</DrawerTitle>
 *       <DrawerDescription>Anyone with the link can view it.</DrawerDescription>
 *     </DrawerHeader>
 *     <div className="px-4">…</div>
 *     <DrawerFooter>
 *       <Button>Copy link</Button>
 *       <DrawerClose asChild>
 *         <Button variant="outline">Done</Button>
 *       </DrawerClose>
 *     </DrawerFooter>
 *   </DrawerContent>
 * </Drawer>
 * ```
 */
function Drawer({ open: openProp, defaultOpen = false, onOpenChange, ...props }: DrawerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : uncontrolledOpen

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!controlled) setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [controlled, onOpenChange]
  )

  const context = React.useMemo(() => ({ open }), [open])

  return (
    <DrawerContext.Provider value={context}>
      <DrawerPrimitive.Root open={open} onOpenChange={setOpen} {...props} />
    </DrawerContext.Provider>
  )
}

export type DrawerTriggerProps = React.ComponentProps<typeof DrawerPrimitive.Trigger>

/**
 * The control that opens the drawer. Pass your own `Button` with `asChild`, so
 * the trigger is one button. Focus returns to it when the drawer closes.
 *
 * ```tsx
 * <DrawerTrigger asChild>
 *   <Button variant="outline">Filters</Button>
 * </DrawerTrigger>
 * ```
 */
function DrawerTrigger(props: DrawerTriggerProps) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

export type DrawerCloseProps = React.ComponentProps<typeof DrawerPrimitive.Close>

/**
 * Closes the drawer. Wrap a footer button in it with `asChild`.
 *
 * ```tsx
 * <DrawerClose asChild>
 *   <Button variant="outline">Cancel</Button>
 * </DrawerClose>
 * ```
 */
function DrawerClose(props: DrawerCloseProps) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

export type DrawerContentProps = Omit<
  React.ComponentProps<typeof DrawerPrimitive.Content>,
  "asChild" | "forceMount"
> & {
  /** The edge it slides in from and is swiped back to. Default `"bottom"`. */
  side?: "bottom" | "top"
  /**
   * Show the × button in the corner. Default `true`. With `false` the button
   * is only hidden visually: it stays in the drawer for keyboard and screen
   * reader users, and appears when it has keyboard focus.
   */
  showCloseButton?: boolean
}

/** The nearest scrolling element between `target` and `root`, or null. */
function scrollerOf(target: Element, root: Element): HTMLElement | null {
  for (let el: Element | null = target; el && el !== root; el = el.parentElement) {
    if (!(el instanceof HTMLElement)) continue
    const { overflowY } = getComputedStyle(el)
    if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) return el
  }
  return null
}

/** Whether `scroller` is at the end a closing swipe moves towards. */
function atStart(scroller: HTMLElement, side: "bottom" | "top") {
  return side === "bottom"
    ? scroller.scrollTop <= 0
    : scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1
}

type Sample = { y: number; t: number }

/**
 * Record a pointer's vertical path into `samples` from its press until its
 * release. Returns a function that stops early.
 */
function trackPointer(down: PointerEvent, samples: Sample[]): () => void {
  samples.length = 0
  samples.push({ y: down.clientY, t: down.timeStamp })
  const onMove = (event: PointerEvent) => {
    if (event.pointerId === down.pointerId) samples.push({ y: event.clientY, t: event.timeStamp })
  }
  const stop = () => {
    window.removeEventListener("pointermove", onMove, true)
    window.removeEventListener("pointerup", onEnd, true)
    window.removeEventListener("pointercancel", onEnd, true)
  }
  const onEnd = (event: PointerEvent) => {
    if (event.pointerId === down.pointerId) stop()
  }
  window.addEventListener("pointermove", onMove, true)
  window.addEventListener("pointerup", onEnd, true)
  window.addEventListener("pointercancel", onEnd, true)
  return stop
}

/** Vertical speed in px/s over the last 100 ms of `samples`. */
function releaseVelocity(samples: Sample[]): number {
  const last = samples[samples.length - 1]
  if (!last) return 0
  let first = last
  for (let i = samples.length - 1; i >= 0; i--) {
    first = samples[i]!
    if (last.t - first.t >= 100) break
  }
  const seconds = (last.t - first.t) / 1000
  return seconds > 0 ? (last.y - first.y) / seconds : 0
}

/** Pressing here never starts a drag: the press belongs to the field. */
const NO_DRAG = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [data-drawer-no-drag]'

/**
 * The drawer itself: the overlay, a grab handle, your content and a close
 * button. It is at most 90% of the viewport high and scrolls inside itself;
 * `DrawerHeader` sticks to the top and `DrawerFooter` to the bottom, above the
 * iPhone home indicator.
 *
 * Swipe it towards its edge to close it: a release past a third of its height,
 * or a fast flick, closes it, and anything less springs back. The drag starts
 * on the handle and the header anywhere, and in the body only when the body is
 * scrolled to the top, so scrolling the content never drags the drawer. With
 * `prefers-reduced-motion: reduce` it fades instead of sliding, and the drag
 * still works. Escape, the close button and a click on the overlay close it
 * too, so nothing depends on the gesture.
 *
 * Mark an element `data-drawer-no-drag` to keep presses on it from dragging,
 * as fields already are.
 *
 * ```tsx
 * <DrawerContent side="top">
 *   <DrawerHeader>
 *     <DrawerTitle>Notifications</DrawerTitle>
 *   </DrawerHeader>
 *   <ul className="px-4 pb-4">…</ul>
 * </DrawerContent>
 * ```
 */
function DrawerContent({
  className,
  children,
  side = "bottom",
  showCloseButton = true,
  onPointerDown,
  ...props
}: DrawerContentProps) {
  const { open } = useDrawerContext("DrawerContent")
  // The operating system's setting, or `<MotionConfig reducedMotion="always">`.
  // Not `useReducedMotionConfig`: `MotionConfig` defaults to "never", which
  // would ignore the system setting.
  const prefersReducedMotion = useReducedMotion()
  const reduceMotion = React.useContext(MotionConfigContext).reducedMotion === "always" || prefersReducedMotion === true
  const dragControls = useDragControls()
  const panelRef = React.useRef<HTMLDivElement>(null)
  const closeRef = React.useRef<HTMLButtonElement>(null)

  // How far the panel is dragged from rest; the overlay fades in step.
  const y = useMotionValue(0)
  const overlayOpacity = useTransform(y, (value) => {
    const height = panelRef.current?.offsetHeight || 1
    return 1 - Math.min(Math.abs(value) / height, 1)
  })

  // The press that may become a drag, for the touch guard below.
  const press = React.useRef<{ scroller: HTMLElement | null; startY: number } | null>(null)
  // The pointer's path during a drag, for the release velocity.
  const path = React.useRef<Sample[]>([])
  const stopTracking = React.useRef<(() => void) | null>(null)
  React.useEffect(() => () => stopTracking.current?.(), [])

  // A closing swipe inside a scroller at its start would otherwise scroll (or
  // overscroll) the page, and the browser would cancel the drag. Stop it here.
  React.useEffect(() => {
    const panel = panelRef.current
    if (!open || !panel) return
    const onTouchMove = (event: TouchEvent) => {
      const current = press.current
      const touch = event.touches[0]
      if (!current || !touch || !event.cancelable) return
      const delta = touch.clientY - current.startY
      const closing = side === "bottom" ? delta > 0 : delta < 0
      if (closing && (!current.scroller || atStart(current.scroller, side))) event.preventDefault()
    }
    const onTouchEnd = () => {
      press.current = null
    }
    panel.addEventListener("touchmove", onTouchMove, { passive: false })
    panel.addEventListener("touchend", onTouchEnd)
    panel.addEventListener("touchcancel", onTouchEnd)
    return () => {
      panel.removeEventListener("touchmove", onTouchMove)
      panel.removeEventListener("touchend", onTouchEnd)
      panel.removeEventListener("touchcancel", onTouchEnd)
    }
  }, [open, side])

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    press.current = null
    const panel = panelRef.current
    const target = event.target
    // React bubbles events through portals: a press in a popover opened from
    // the drawer arrives here too, but is not inside the panel.
    if (!panel || !(target instanceof Element) || !panel.contains(target)) return
    if (event.pointerType === "mouse" && event.button !== 0) return
    if (target.closest(NO_DRAG)) return

    const onGrip = target.closest('[data-slot="drawer-handle"], [data-slot="drawer-header"]')
    const scroller = onGrip ? null : scrollerOf(target, panel)
    if (scroller && !atStart(scroller, side)) return

    press.current = { scroller, startY: event.clientY }
    stopTracking.current?.()
    stopTracking.current = trackPointer(event.nativeEvent, path.current)
    dragControls.start(event)
  }

  const endDrag = (_event: unknown, info: PanInfo) => {
    press.current = null
    const height = panelRef.current?.offsetHeight ?? 0
    const sign = side === "bottom" ? 1 : -1
    const distance = y.get() * sign
    // motion samples the pointer once a frame, so a flick whose last moves
    // land in the frame of release reads slow. Take the faster of the two.
    const velocity = Math.max(info.velocity.y * sign, releaseVelocity(path.current) * sign)
    if (distance > 0 && (distance > height * CLOSE_DISTANCE || velocity > CLOSE_VELOCITY)) {
      closeRef.current?.click()
    } else if (distance > 0) {
      animate(y, 0, { type: "spring", stiffness: 400, damping: 40 })
    }
  }

  const hidden = side === "bottom" ? { y: "100%" } : { y: "-100%" }
  const offscreen = reduceMotion ? { opacity: 0 } : hidden
  const onscreen = reduceMotion ? { opacity: 1 } : { y: 0 }

  return (
    <AnimatePresence>
      {open ? (
        <DrawerPrimitive.Portal forceMount>
          <DrawerPrimitive.Overlay forceMount asChild>
            <motion.div
              data-slot="drawer-overlay"
              className="fixed inset-0 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduceMotion ? FADE : SLIDE}
            >
              <motion.div className="absolute inset-0 bg-black/50" style={{ opacity: overlayOpacity }} />
            </motion.div>
          </DrawerPrimitive.Overlay>
          <DrawerPrimitive.Content forceMount asChild {...props}>
            <motion.div
              data-slot="drawer-content"
              data-side={side}
              className={cn(
                "fixed inset-x-0 z-50 flex max-h-[90dvh] flex-col outline-none",
                side === "bottom" ? "bottom-0" : "top-0"
              )}
              initial={offscreen}
              animate={onscreen}
              exit={offscreen}
              transition={reduceMotion ? FADE : SLIDE}
            >
              <motion.div
                ref={panelRef}
                data-slot="drawer-panel"
                data-side={side}
                className={cn(
                  "group/drawer relative flex min-h-0 flex-1 flex-col bg-popover text-popover-foreground shadow-lg",
                  side === "bottom"
                    ? "rounded-t-xl border-t"
                    : "flex-col-reverse rounded-b-xl border-b pt-[env(safe-area-inset-top)]",
                  className
                )}
                drag="y"
                dragControls={dragControls}
                dragListener={false}
                dragMomentum={false}
                dragConstraints={side === "bottom" ? { top: 0 } : { bottom: 0 }}
                dragElastic={side === "bottom" ? { top: 0.05 } : { bottom: 0.05 }}
                onDragEnd={endDrag}
                onPointerDown={(event) => {
                  onPointerDown?.(event)
                  if (!event.defaultPrevented) startDrag(event)
                }}
                style={{ y }}
              >
                <div
                  data-slot="drawer-handle"
                  aria-hidden
                  className="flex shrink-0 touch-none justify-center py-3"
                >
                  <div className="h-1.5 w-10 rounded-full bg-muted-foreground" />
                </div>
                <div className="flex min-h-0 flex-1 flex-col">
                  <div
                    data-slot="drawer-body"
                    className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
                  >
                    {children}
                  </div>
                  {side === "bottom" ? (
                    <div aria-hidden className="h-[env(safe-area-inset-bottom)] shrink-0" />
                  ) : null}
                </div>
                <DrawerPrimitive.Close
                  ref={closeRef}
                  data-slot="drawer-close-button"
                  className={cn(
                    "absolute right-3 z-20 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground ring-offset-popover transition-[color,opacity] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden",
                    side === "bottom" ? "top-3" : "top-[calc(env(safe-area-inset-top)+0.75rem)]",
                    !showCloseButton && "pointer-events-none opacity-0 focus-visible:pointer-events-auto focus-visible:opacity-100"
                  )}
                >
                  <XIcon className="size-4" aria-hidden />
                  <span className="sr-only">Close</span>
                </DrawerPrimitive.Close>
              </motion.div>
            </motion.div>
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Portal>
      ) : null}
    </AnimatePresence>
  )
}

export type DrawerHeaderProps = React.ComponentProps<"div">

/**
 * The title and description at the top. It stays in view while the body
 * scrolls, and a drag that starts on it always moves the drawer.
 *
 * ```tsx
 * <DrawerHeader>
 *   <DrawerTitle>Filters (3)</DrawerTitle>
 *   <DrawerDescription>Narrow the deployment list.</DrawerDescription>
 * </DrawerHeader>
 * ```
 */
function DrawerHeader({ className, ...props }: DrawerHeaderProps) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "sticky top-0 z-10 flex touch-none flex-col gap-1.5 bg-popover px-4 pt-1 pr-12 pb-4 group-data-[side=top]/drawer:pt-4",
        className
      )}
      {...props}
    />
  )
}

export type DrawerFooterProps = React.ComponentProps<"div">

/**
 * Actions at the bottom. It stays in view while the body scrolls, above the
 * iPhone home indicator.
 *
 * ```tsx
 * <DrawerFooter>
 *   <Button>Apply</Button>
 *   <DrawerClose asChild>
 *     <Button variant="outline">Cancel</Button>
 *   </DrawerClose>
 * </DrawerFooter>
 * ```
 */
function DrawerFooter({ className, ...props }: DrawerFooterProps) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("sticky bottom-0 z-10 mt-auto flex flex-col gap-2 bg-popover p-4", className)}
      {...props}
    />
  )
}

export type DrawerTitleProps = React.ComponentProps<typeof DrawerPrimitive.Title>

/**
 * The drawer's accessible name. Required, as for `DialogTitle`: to hide it,
 * add `className="sr-only"` rather than leaving it out.
 *
 * ```tsx
 * <DrawerTitle>Share project</DrawerTitle>
 * ```
 */
function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("font-semibold text-foreground", className)}
      {...props}
    />
  )
}

export type DrawerDescriptionProps = React.ComponentProps<typeof DrawerPrimitive.Description>

/**
 * A sentence under the title, read out after it. Without one, pass
 * `aria-describedby={undefined}` to `DrawerContent` to quiet Radix's warning.
 *
 * ```tsx
 * <DrawerDescription>Anyone with the link can view it.</DrawerDescription>
 * ```
 */
function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}
