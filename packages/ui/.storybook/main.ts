import { resolve } from "node:path"
import type { StorybookConfig } from "@storybook/react-vite"

/**
 * `AppShell`, `WorkspaceSwitcher` and `UserMenu` import `next/link` and
 * `next/navigation`. Storybook runs on Vite, outside Next, so both point at
 * small mocks instead. Paths resolve from `packages/ui`, where the storybook
 * scripts run.
 */
const NEXT_MOCKS = [
  { find: /^next\/link$/, replacement: resolve(process.cwd(), ".storybook/next-mocks/link.tsx") },
  {
    find: /^next\/navigation$/,
    replacement: resolve(process.cwd(), ".storybook/next-mocks/navigation.ts"),
  },
]

const config: StorybookConfig = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-essentials", "@storybook/addon-a11y"],
  framework: { name: "@storybook/react-vite", options: {} },
  typescript: { reactDocgen: "react-docgen-typescript" },
  core: { disableTelemetry: true },
  async viteFinal(config) {
    const { default: tailwindcss } = await import("@tailwindcss/vite")
    config.plugins = [...(config.plugins ?? []), tailwindcss()]
    const alias = config.resolve?.alias ?? []
    config.resolve = {
      ...config.resolve,
      alias: [
        ...NEXT_MOCKS,
        ...(Array.isArray(alias)
          ? alias
          : Object.entries(alias).map(([find, replacement]) => ({ find, replacement }))),
      ],
    }
    return config
  },
}

export default config
