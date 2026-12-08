// Shared fixtures for the ActivityFeed stories and Patterns/Detail: one
// deployment's history and a workspace audit log, at fixed times, so every
// snapshot reads the same.

import type * as React from "react"
import {
  AlertTriangleIcon,
  CheckIcon,
  GitBranchIcon,
  InfoIcon,
  RocketIcon,
  RotateCcwIcon,
  ShieldAlertIcon,
  XIcon,
} from "lucide-react"

import type { ActivityItem } from "../../src/lib/activity-feed-model"

/** The request time every story's `now` is set to. */
export const NOW = "2026-11-30T15:00:00Z"

function link(href: string, text: string) {
  return (
    <a href={href} className="text-brand underline-offset-4 hover:underline">
      {text}
    </a>
  )
}

/** One deployment's history, newest first, over two days. */
export const DEPLOYMENT_HISTORY: ActivityItem[] = [
  {
    id: "h6",
    actor: null,
    action: "promoted the deployment to",
    target: link("#domain", "checkout.acme.dev"),
    time: "2026-11-30T14:56:00Z",
    icon: <RocketIcon />,
    variant: "success",
  },
  {
    id: "h5",
    actor: null,
    action: "passed 18 of 18 checks",
    time: "2026-11-30T14:55:10Z",
    icon: <CheckIcon />,
    variant: "success",
  },
  {
    id: "h4",
    actor: { name: "Sam Rivera" },
    action: "approved the deployment",
    time: "2026-11-30T14:40:00Z",
    detail: (
      <blockquote className="border-border text-muted-foreground border-l-2 pl-3">
        Totals match staging to the penny. Ship it.
      </blockquote>
    ),
  },
  {
    id: "h3",
    actor: { name: "Priya Shah" },
    action: "pushed a commit to",
    target: <code className="font-mono text-xs">main</code>,
    time: "2026-11-30T14:31:00Z",
    icon: <GitBranchIcon />,
  },
  {
    id: "h2",
    actor: null,
    action: "flagged a slow build step",
    time: "2026-11-29T18:12:00Z",
    icon: <AlertTriangleIcon />,
    variant: "warning",
  },
  {
    id: "h1",
    actor: { name: "Priya Shah" },
    action: "created the deployment",
    time: "2026-11-29T18:02:00Z",
  },
]

/** Every `variant`, one item each, plus an avatar and the system's dot. */
export const EVERY_VARIANT: ActivityItem[] = [
  { id: "v1", actor: { name: "Sam Rivera" }, action: "changed the plan to Team", time: "2026-11-30T14:55:00Z", icon: <InfoIcon /> },
  { id: "v2", actor: null, action: "finished a deployment", time: "2026-11-30T14:50:00Z", icon: <CheckIcon />, variant: "success" },
  { id: "v3", actor: null, action: "noticed a slow build", time: "2026-11-30T14:45:00Z", icon: <AlertTriangleIcon />, variant: "warning" },
  { id: "v4", actor: { name: "Priya Shah" }, action: "added a domain", time: "2026-11-30T14:40:00Z", icon: <InfoIcon />, variant: "info" },
  { id: "v5", actor: null, action: "failed a deployment", time: "2026-11-30T14:35:00Z", icon: <XIcon />, variant: "destructive" },
  { id: "v6", actor: { name: "Jonas Berg" }, action: "commented", time: "2026-11-30T14:30:00Z" },
  { id: "v7", actor: null, action: "rotated the signing key", time: "2026-11-30T14:25:00Z" },
]

export type AuditEvent = ActivityItem & { actorId: string; type: "deploy" | "member" | "security" | "settings" }

const PEOPLE = [
  { id: "sam", name: "Sam Rivera" },
  { id: "priya", name: "Priya Shah" },
  { id: "jonas", name: "Jonas Berg" },
]

const KINDS: { type: AuditEvent["type"]; action: string; target: string; icon: React.ReactNode; variant?: ActivityItem["variant"] }[] = [
  { type: "deploy", action: "deployed", target: "#", icon: <RocketIcon />, variant: "success" },
  { type: "member", action: "invited", target: "ama@acme.dev", icon: <InfoIcon />, variant: "info" },
  { type: "security", action: "revoked a token for", target: "ci-runner", icon: <ShieldAlertIcon />, variant: "destructive" },
  { type: "settings", action: "changed the build command of", target: "checkout", icon: <GitBranchIcon /> },
  { type: "deploy", action: "rolled back", target: "#", icon: <RotateCcwIcon />, variant: "warning" },
]

/** A workspace's audit log: `count` events, an hour and a quarter apart, newest first. */
export function makeAuditLog(count: number): AuditEvent[] {
  const start = Date.parse(NOW) - 10 * 60_000
  return Array.from({ length: count }, (_, index) => {
    const person = PEOPLE[index % PEOPLE.length]!
    const kind = KINDS[index % KINDS.length]!
    const target = kind.target === "#" ? `#${200 - index}` : kind.target
    return {
      id: `evt_${index + 1}`,
      actorId: person.id,
      type: kind.type,
      actor: { name: person.name },
      action: kind.action,
      target: link(`#${target}`, target),
      time: new Date(start - index * 75 * 60_000).toISOString(),
      icon: kind.icon,
      variant: kind.variant,
    }
  })
}

export const AUDIT_PEOPLE = PEOPLE
