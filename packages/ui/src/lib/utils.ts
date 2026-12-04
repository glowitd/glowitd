import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * tailwind-merge only knows Tailwind's default scales. Every custom `text-*`
 * utility in `styles/globals.css` must be registered here, or it is read as a
 * text colour and stripped whenever a real colour sits alongside it (and vice
 * versa). `pnpm check:merge` fails when one is missing.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      // `--text-display-*` in @theme: font sizes.
      text: ["display-xs", "display-sm", "display-md", "display-lg", "display-xl", "display-2xl"],
    },
    classGroups: {
      // `.text-gradient-brand` sets `color`, so it replaces a text colour.
      "text-color": [{ text: ["gradient-brand"] }],
    },
  },
})

/**
 * Merge Tailwind class names safely.
 * Later classes win over earlier ones, so consumer `className` always overrides.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
