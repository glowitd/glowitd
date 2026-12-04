import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { BrowserFrame } from "@glowitd/ui"

/**
 * A screenshot of one of the site's demo pages, framed, linking to the live
 * page. Full-page layouts are not embedded in the docs; this shows what one
 * looks like and sends the reader to the real thing.
 *
 * There is a screenshot per theme, in `public/demo-shots/<name>-light.jpg` and
 * `-dark.jpg`, and the page's theme picks one. Swapping an image is the one job
 * a `dark:` variant is for.
 */
export function DemoShot({
  name,
  href,
  alt,
  label,
}: {
  /** File stem in `public/demo-shots/`. */
  name: string
  /** The demo page. */
  href: string
  /** What the screenshot shows. */
  alt: string
  /** Link text under the frame. */
  label: string
}) {
  // Eager: on the Marketing and Auth pages the frame sits near the top, and is
  // usually the largest thing painted.
  const image = { width: 1280, height: 800, sizes: "(min-width: 1024px) 720px, 100vw", loading: "eager" as const }

  return (
    <Link
      href={href}
      className="not-prose group focus-visible:ring-ring/50 my-6 block rounded-xl focus-visible:ring-[3px] focus-visible:outline-none"
    >
      <BrowserFrame url={href} className="shadow-lg">
        {/* BrowserFrame makes every img a block, so the swap is on wrappers. */}
        <div className="dark:hidden">
          <Image src={`/demo-shots/${name}-light.jpg`} alt={alt} {...image} />
        </div>
        <div className="hidden dark:block">
          <Image src={`/demo-shots/${name}-dark.jpg`} alt={alt} {...image} />
        </div>
      </BrowserFrame>
      <span className="text-brand mt-3 inline-flex items-center gap-1 text-sm font-medium group-hover:underline">
        {label} <ArrowRightIcon className="size-3.5" aria-hidden />
      </span>
    </Link>
  )
}
