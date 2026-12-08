import githubLightHighContrast from "shiki/themes/github-light-high-contrast.mjs"
import type { ThemeRegistration } from "shiki"

/**
 * The light Shiki theme for code samples: GitHub Light High Contrast, with a
 * darker comment colour.
 *
 * Code blocks sit on `surface-sunken` (#e9edf1 in light mode). Every bundled
 * light theme in Shiki 4.4 has a token colour below 4.5:1 on that surface;
 * GitHub Light High Contrast has one, its comment grey (#66707b, 4.28:1).
 * #59636e is 5.20:1 there, 5.64:1 on inline code's `muted`, and 5.17:1 on a
 * highlighted line. The dark theme, `github-dark-default`, already passes.
 *
 * This is a theme, not CSS over Shiki's output: Fumadocs' `shiki.css` still
 * binds the colours, as rule 1 of "Rules for docs" asks.
 */
export const glowShikiLight: ThemeRegistration = {
  ...githubLightHighContrast,
  name: "glow-light",
  tokenColors: githubLightHighContrast.tokenColors?.map((rule) =>
    rule.settings.foreground?.toLowerCase() === "#66707b"
      ? { ...rule, settings: { ...rule.settings, foreground: "#59636e" } }
      : rule,
  ),
}

/**
 * The one theme pair for every code sample on the site: `glowShikiLight` in
 * light mode, `github-dark-default` in dark. Every token colour of both clears
 * 4.5:1 on the code surfaces.
 *
 * Highlight code only with this pair. Today one path highlights: Fumadocs'
 * `rehypeCode`, configured in `source.config.ts`, which covers every MDX
 * fence, inline code with a `{:lang}` suffix, and the source beside each
 * `<ComponentPreview>` (`lib/remark-preview.ts` leaves that fence in the page).
 * `CodeBlock`, `InstallCommand` and `RegistryCommand` render plain text. A new
 * path, such as Shiki's `codeToHtml` or Fumadocs' `DynamicCodeBlock`, takes
 * `themes: glowShikiThemes` too.
 */
export const glowShikiThemes = {
  light: glowShikiLight,
  dark: "github-dark-default",
} as const satisfies Record<"light" | "dark", ThemeRegistration | string>
