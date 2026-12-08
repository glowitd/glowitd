import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

/**
 * Renders a code sample live, from the sample itself.
 *
 * In MDX, wrap a fenced sample in `<ComponentPreview>`:
 *
 * ````mdx
 * <ComponentPreview>
 *
 * ```tsx title="components/deploy-states.tsx"
 * import { Badge } from "@glowitd/ui"
 *
 * export function DeployStates() { … }
 * ```
 *
 * </ComponentPreview>
 * ````
 *
 * The fence's code is written to `.previews/<hash>.tsx` and imported, and the
 * element becomes `DocsPreview` (see `components/docs-preview.tsx`) holding the
 * exported component and the fence. So the preview and the code beside it are
 * the same text: they cannot disagree, and a sample that does not compile
 * fails the build. The fence is still an ordinary code block in the page, with
 * its filename and copy button.
 *
 * The sample must be a complete module that exports one component taking no
 * props (`export function X()` or `export default function X()`). Samples that
 * need a `next/link` route or a network call are better left unwrapped: the
 * preview runs them for real.
 *
 * A `<ComponentPreview>` that already has a `code` prop, or holds anything but
 * one fence, is left alone.
 */

// The mdast nodes this touches, loosely typed: remark-mdx's types are not
// dependencies of this app.
type Node = {
  type: string
  name?: string | null
  lang?: string | null
  value?: string
  attributes?: { type: string; name?: string }[]
  children?: Node[]
  data?: Record<string, unknown>
}

type File = { path?: string; cwd?: string }

const OUT_DIR = ".previews"

function walk(node: Node, visit: (node: Node) => void) {
  visit(node)
  for (const child of node.children ?? []) walk(child, visit)
}

/** Write only when the content changed, so the dev server is not woken for nothing. */
function writeIfChanged(file: string, content: string) {
  if (existsSync(file) && readFileSync(file, "utf8") === content) return
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, content)
}

/** `import { exported as local } from "source"` (or the default form) as an MDX ESM node. */
function importNode(local: string, exported: string | null, source: string): Node {
  const id = (name: string) => ({ type: "Identifier", name })
  const specifier = exported
    ? { type: "ImportSpecifier", imported: id(exported), local: id(local) }
    : { type: "ImportDefaultSpecifier", local: id(local) }
  const value = exported
    ? `import { ${exported} as ${local} } from ${JSON.stringify(source)}`
    : `import ${local} from ${JSON.stringify(source)}`

  return {
    type: "mdxjsEsm",
    value,
    data: {
      estree: {
        type: "Program",
        sourceType: "module",
        body: [
          {
            type: "ImportDeclaration",
            specifiers: [specifier],
            source: { type: "Literal", value: source, raw: JSON.stringify(source) },
            attributes: [],
          },
        ],
      },
    },
  }
}

export function remarkPreview() {
  return (tree: Node, file: File) => {
    const root = path.resolve(file.cwd ?? process.cwd())
    const imports = new Map<string, Node>()

    walk(tree, (node) => {
      if (node.type !== "mdxJsxFlowElement" || node.name !== "ComponentPreview") return
      if (node.attributes?.some((a) => a.name === "code")) return
      const children = node.children ?? []
      if (children.length !== 1 || children[0].type !== "code") return

      const fence = children[0]
      const source = fence.value ?? ""
      const match = source.match(/^export\s+(default\s+)?function\s+([A-Z]\w*)/m)
      if (!match) {
        throw new Error(
          `${file.path ?? "MDX"}: a <ComponentPreview> sample must export a component, ` +
            "as `export function Name()` or `export default function Name()`."
        )
      }
      const [, isDefault, name] = match

      const hash = createHash("sha256").update(source).digest("hex").slice(0, 12)
      const ext = fence.lang === "jsx" ? "jsx" : "tsx"
      const target = path.join(root, OUT_DIR, `${hash}.${ext}`)
      writeIfChanged(target, source)

      const from = file.path ? path.dirname(path.resolve(root, file.path)) : root
      let specifier = path.relative(from, target).split(path.sep).join("/")
      if (!specifier.startsWith(".")) specifier = `./${specifier}`

      const local = `Preview_${hash}`
      // The same sample twice on a page shares one import.
      imports.set(local, importNode(local, isDefault ? null : name, specifier))

      node.name = "DocsPreview"
      node.children = [{ type: "mdxJsxFlowElement", name: local, attributes: [], children: [] }, fence]
    })

    tree.children = [...imports.values(), ...(tree.children ?? [])]
  }
}
