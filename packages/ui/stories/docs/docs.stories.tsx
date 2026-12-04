import type { Meta, StoryObj } from "@storybook/react"

import { Button } from "../../src/components/button"
import { Callout } from "../../src/docs/callout"
import { CodeBlock } from "../../src/docs/code-block"
import { ComponentPreview } from "../../src/docs/component-preview"
import { DocCard, DocCards } from "../../src/docs/doc-cards"
import { DocFooter, DocHeader, DocPager } from "../../src/docs/doc-page"
import { Endpoint, ParamTable, ResponseTable } from "../../src/docs/endpoint"
import { File, FileTree, Folder } from "../../src/docs/file-tree"
import { InstallCommand } from "../../src/docs/install-command"
import { PropsTable } from "../../src/docs/props-table"
import { Step, Steps } from "../../src/docs/steps"
import { TableOfContents } from "../../src/docs/toc"
import { VersionSwitcher } from "../../src/docs/version-switcher"

const meta: Meta = { title: "Docs/Components", parameters: { layout: "fullscreen" } }
export default meta
type Story = StoryObj

const SAMPLE = `import { GlowProvider } from "@glowitd/ui"
import "@glowitd/ui/styles.css"

export default function RootLayout({ children }) {
  return <GlowProvider>{children}</GlowProvider>
}`

export const Callouts: Story = {
  render: () => (
    <div className="max-w-2xl">
      <Callout type="note">Context the reader can skip.</Callout>
      <Callout type="info">Something to know, but not to act on.</Callout>
      <Callout type="tip">A better way to do what they are already doing.</Callout>
      <Callout type="warning">A foot-gun. They can proceed, carefully.</Callout>
      <Callout type="danger" title="Do not do this">
        Data loss, a security hole, or a thing that simply will not work.
      </Callout>
    </div>
  ),
}

export const Code: Story = {
  render: () => (
    <div className="max-w-2xl">
      <CodeBlock filename="app/layout.tsx" code={SAMPLE}>
        {SAMPLE}
      </CodeBlock>
      <CodeBlock terminal filename="Terminal" code="pnpm add @glowitd/ui">
        pnpm add @glowitd/ui
      </CodeBlock>
      <CodeBlock lang="json" noCopy>
        {`{ "transpilePackages": ["@glowitd/ui"] }`}
      </CodeBlock>
    </div>
  ),
}

export const Install: Story = {
  render: () => (
    <div className="flex max-w-2xl flex-col">
      <InstallCommand packages="@glowitd/ui" />
      <InstallCommand type="exec" packages="shadcn@latest add ./r/button.json" />
      <InstallCommand type="run" packages="build" flags="--filter @glowitd/ui" />
      {/* npm is not offered, so the first listed manager opens instead. */}
      <InstallCommand packages="@glowitd/ui" managers={["pnpm", "bun"]} />
    </div>
  ),
}

export const Walkthrough: Story = {
  render: () => (
    <div className="max-w-2xl">
      <Steps>
        <Step title="Add the package">
          <InstallCommand packages="@glowitd/ui" />
        </Step>
        <Step title="Transpile it">
          <p className="text-muted-foreground text-sm">
            The package ships TypeScript source, so Next compiles it with your app.
          </p>
        </Step>
        <Step title="Wrap the layout">
          <CodeBlock code={SAMPLE}>{SAMPLE}</CodeBlock>
        </Step>
      </Steps>
    </div>
  ),
}

export const Cards: Story = {
  render: () => (
    <div className="max-w-2xl">
      <DocCards>
        <DocCard href="#" title="Tokens" description="The colour contract every component obeys." />
        <DocCard href="#" title="Components" description="Every primitive, grouped by job." />
        <DocCard href="#" title="Marketing" description="Whole bands of a landing page." badge="New" />
        <DocCard href="#" title="Storybook" description="Every state, both themes." external />
      </DocCards>
    </div>
  ),
}

export const Files: Story = {
  render: () => (
    <div className="max-w-md">
      <FileTree>
        <Folder name="app" defaultOpen>
          <File name="layout.tsx" note="imports the stylesheet" highlight />
          <File name="page.tsx" />
          <Folder name="(auth)">
            <File name="sign-in/page.tsx" />
            <File name="sign-up/page.tsx" />
          </Folder>
        </Folder>
        <File name="next.config.ts" note="transpilePackages" highlight />
        <File name="package.json" muted />
      </FileTree>
    </div>
  ),
}

export const PageFurniture: Story = {
  render: () => (
    <div className="grid max-w-5xl gap-10 lg:grid-cols-[1fr_14rem]">
      <div>
        <DocHeader
          eyebrow="Foundations"
          title="Tokens"
          description="The colour contract every component obeys."
          badge="Stable"
          links={
            <>
              <Button size="sm" variant="outline">
                Source
              </Button>
              <Button size="sm" variant="ghost">
                Storybook
              </Button>
            </>
          }
        />
        <p className="text-muted-foreground text-sm">
          Body copy would sit here. The pager and footer below close the page.
        </p>
        <DocPager
          previous={{ title: "Install", href: "#" }}
          next={{ title: "Typography", href: "#" }}
        />
        <DocFooter editHref="#" lastUpdated="11 September 2026" />
      </div>
      <TableOfContents
        className="h-fit"
        items={[
          { id: "a", title: "The tokens", depth: 2 },
          { id: "b", title: "primary is not brand", depth: 2 },
          { id: "c", title: "Two roles", depth: 3 },
          { id: "d", title: "Contrast is enforced", depth: 2 },
        ]}
      />
    </div>
  ),
}

export const Api: Story = {
  name: "API reference",
  render: () => (
    <div className="max-w-3xl">
      <PropsTable
        title="Callout"
        props={[
          {
            name: "type",
            type: '"note" | "info" | "tip" | "warning" | "danger"',
            defaultValue: '"note"',
            description: "Which kind of aside this is.",
          },
          { name: "title", type: "React.ReactNode", description: "Overrides the default heading." },
          { name: "children", type: "React.ReactNode", required: true, description: "The body." },
          {
            name: "icon",
            type: "React.ReactNode",
            description: "Replace the icon, or pass null for none.",
            deprecated: "Use the type's default icon instead.",
          },
        ]}
      />

      <Endpoint
        method="POST"
        path="/v1/projects/{id}/labels"
        summary="Generate a region label for a project."
        auth="projects:write"
      />
      <ParamTable
        title="Path parameters"
        params={[
          {
            name: "id",
            type: "string",
            required: true,
            description: "The project id.",
            example: "Acme-104882",
          },
        ]}
      />
      <ResponseTable
        responses={[
          { status: 201, description: "Label generated." },
          { status: 409, description: "The project is cancelled." },
          { status: 503, description: "The region is unavailable. Retry with backoff." },
        ]}
      />
    </div>
  ),
}

export const Preview: Story = {
  render: () => (
    <div className="max-w-3xl">
      <ComponentPreview
        viewports
        code={
          <pre>
            <code>{`<Button>Create a project</Button>`}</code>
          </pre>
        }
      >
        <div className="flex justify-center gap-3">
          <Button>Create a project</Button>
          <Button variant="outline">Read the case study</Button>
        </div>
      </ComponentPreview>
    </div>
  ),
}

export const Versions: Story = {
  render: () => (
    <div className="max-w-56">
      <VersionSwitcher
        label="Version"
        value="v0.3"
        options={[
          { value: "v0.3", label: "v0.3", badge: "Latest" },
          { value: "v0.2", label: "v0.2" },
          { value: "v0.1", label: "v0.1", badge: "Archived" },
        ]}
      />
    </div>
  ),
}
