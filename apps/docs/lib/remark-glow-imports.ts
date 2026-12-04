/**
 * Records which `@glowitd/ui` names a page imports in its code samples.
 *
 * Search indexes prose and headings, never code blocks, so a name that only
 * appears in a sample (`SignInForm`, `PricingTable`) would be unfindable. The
 * page whose sample imports a component is where its usage is shown, so search
 * uses this list to find that page. Exported as `glowImports` on each page.
 */

const IMPORT = /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["']@glowitd\/ui["']/g
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

interface Node {
  type: string
  value?: unknown
  children?: Node[]
}

export function remarkGlowImports() {
  return (tree: Node, file: { data: Record<string, unknown> }) => {
    const names = new Set<string>()

    const walk = (node: Node) => {
      if (node.type === "code" && typeof node.value === "string") {
        for (const match of node.value.matchAll(IMPORT)) {
          for (const specifier of match[1].split(",")) {
            const name = specifier
              .replace(/^\s*type\s+/, "")
              .split(/\s+as\s+/)[0]
              .trim()
            if (IDENTIFIER.test(name)) names.add(name)
          }
        }
      }
      node.children?.forEach(walk)
    }

    walk(tree)
    file.data.glowImports = [...names].sort()
  }
}
