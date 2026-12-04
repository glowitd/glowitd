import * as React from "react"
import { ComponentPreview, type ComponentPreviewProps } from "@glowitd/ui"

/**
 * What `<ComponentPreview>` around a fenced sample becomes (see
 * `lib/remark-preview.ts`). Its two children are the sample's exported
 * component and the fence, rendered by MDX as a `CodeBlock`; this puts the
 * first in the preview pane and the second on the Code tab.
 */
export function DocsPreview({ children, ...props }: Omit<ComponentPreviewProps, "code">) {
  const [live, source] = React.Children.toArray(children)
  return (
    <ComponentPreview {...props} code={source}>
      {live}
    </ComponentPreview>
  )
}
