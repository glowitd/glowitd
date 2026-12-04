import { InstallCommand } from "@glowitd/ui"

import index from "../public/r/index.json"
import { registryItemUrl, registryUrl } from "@/lib/site"

type RegistryItemType = "registry:style" | "registry:ui" | "registry:lib"

/**
 * The shadcn command for one registry item, in every package manager, pointed
 * at `registryUrl` so a preview or a local build shows its own host.
 *
 * ```mdx
 * <RegistryCommand item="button" />
 * ```
 */
export function RegistryCommand({ item }: { item: string }) {
  return <InstallCommand type="exec" packages={`shadcn@latest add ${registryItemUrl(item)}`} />
}

/** The registry index URL, as a link. */
export function RegistryIndexLink() {
  const href = `${registryUrl}/r/index.json`
  return (
    <a href={href}>
      <code>{href}</code>
    </a>
  )
}

/**
 * Every item of one type in the registry, read from `public/r/index.json` at
 * build time — the same file `registry:build` writes, so the list cannot drift.
 */
export function RegistryItems({ type }: { type: RegistryItemType }) {
  const items = index.items
    .filter((item) => item.type === type)
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th>Description</th>
          <th>Command</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.name} id={`registry-${item.name}`}>
            <td>
              <a href={registryItemUrl(item.name)}>
                <code>{item.name}</code>
              </a>
            </td>
            <td>{item.description}</td>
            <td>
              <code className="whitespace-nowrap">
                npx shadcn@latest add {registryItemUrl(item.name)}
              </code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** How many items the registry holds, for prose. */
export function RegistryCount() {
  return <>{index.items.length}</>
}
