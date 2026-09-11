import * as React from "react"

import { cn } from "../lib/utils"
import { Badge } from "../components/badge"

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS"

/**
 * Method colours. Deliberately not one colour per method invented from nothing:
 * read-only is informational, creation is success, destruction is destructive,
 * and mutation-in-place is a warning. That mapping is guessable.
 */
const METHOD_VARIANT: Record<HttpMethod, React.ComponentProps<typeof Badge>["variant"]> = {
  GET: "info",
  HEAD: "info",
  OPTIONS: "muted",
  POST: "success",
  PUT: "warning",
  PATCH: "warning",
  DELETE: "destructive",
}

export type EndpointProps = React.ComponentProps<"div"> & {
  method: HttpMethod
  /** The path, with `{braces}` around parameters. */
  path: string
  /** One line: what the endpoint does. */
  summary?: React.ReactNode
  /** "Requires the `shipments:write` scope." */
  auth?: React.ReactNode
  deprecated?: boolean
}

/**
 * The header for one HTTP endpoint in an API reference.
 *
 * ```mdx
 * <Endpoint method="POST" path="/v1/shipments/{id}/labels"
 *   summary="Generate a carrier label." auth="shipments:write" />
 *
 * <ParamTable title="Path parameters" params={[
 *   { name: "id", type: "string", required: true, description: "The consignment id." },
 * ]} />
 * ```
 */
function Endpoint({
  className,
  method,
  path,
  summary,
  auth,
  deprecated,
  children,
  ...props
}: EndpointProps) {
  return (
    <div
      data-slot="endpoint"
      className={cn(
        "border-border bg-card my-6 flex flex-col gap-3 rounded-lg border p-4",
        deprecated && "opacity-75",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={METHOD_VARIANT[method]} className="rounded-md font-mono text-[11px]">
          {method}
        </Badge>
        <code className="text-foreground font-mono text-sm break-all">
          {/* Parameters in the path are picked out so they read as slots. */}
          {path.split(/(\{[^}]+\})/g).map((part, i) =>
            part.startsWith("{") ? (
              <span key={i} className="text-brand">
                {part}
              </span>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </code>
        {deprecated ? (
          <Badge variant="warning" className="text-[10px]">
            deprecated
          </Badge>
        ) : null}
      </div>
      {summary ? <p className="text-muted-foreground m-0 text-sm">{summary}</p> : null}
      {auth ? (
        <p className="text-muted-foreground m-0 text-xs">
          Scope: <code className="font-mono">{auth}</code>
        </p>
      ) : null}
      {children}
    </div>
  )
}

export type ParamDefinition = {
  name: string
  type: string
  required?: boolean
  description?: React.ReactNode
  /** Example value, shown in mono under the description. */
  example?: string
}

export type ParamTableProps = React.ComponentProps<"div"> & {
  params: ParamDefinition[]
  /** "Path parameters", "Query parameters", "Body". */
  title?: React.ReactNode
}

/** Parameters for an endpoint. Same responsive treatment as `PropsTable`. */
function ParamTable({ className, params, title, ...props }: ParamTableProps) {
  return (
    <div data-slot="param-table" className={cn("my-6", className)} {...props}>
      {title ? <p className="eyebrow text-muted-foreground mb-3">{title}</p> : null}
      <div className="border-border divide-border flex flex-col divide-y rounded-lg border">
        {params.map((param) => (
          <div key={param.name} className="flex flex-col gap-1 p-3.5 sm:flex-row sm:gap-4">
            <div className="flex min-w-48 shrink-0 flex-wrap items-baseline gap-2">
              <code className="font-mono text-sm font-medium">{param.name}</code>
              <code className="text-brand font-mono text-xs">{param.type}</code>
              {param.required ? (
                <span className="text-destructive text-xs">required</span>
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              {param.description ? (
                <p className="text-muted-foreground m-0 text-sm text-pretty">
                  {param.description}
                </p>
              ) : null}
              {param.example ? (
                <p className="text-muted-foreground m-0 pt-1 font-mono text-xs">
                  e.g. {param.example}
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export type ResponseDefinition = {
  /** HTTP status code. */
  status: number
  description: React.ReactNode
}

/** The status codes an endpoint returns. */
function ResponseTable({
  className,
  responses,
  title = "Responses",
  ...props
}: React.ComponentProps<"div"> & { responses: ResponseDefinition[]; title?: React.ReactNode }) {
  return (
    <div data-slot="response-table" className={cn("my-6", className)} {...props}>
      {title ? <p className="eyebrow text-muted-foreground mb-3">{title}</p> : null}
      <div className="border-border divide-border flex flex-col divide-y rounded-lg border">
        {responses.map((response) => (
          <div key={response.status} className="flex items-baseline gap-4 p-3.5">
            <Badge
              variant={
                response.status < 300 ? "success" : response.status < 500 ? "warning" : "destructive"
              }
              className="rounded-md font-mono text-[11px]"
            >
              {response.status}
            </Badge>
            <p className="text-muted-foreground m-0 text-sm text-pretty">{response.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export { Endpoint, ParamTable, ResponseTable }
