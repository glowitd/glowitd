import * as React from "react"

import { cn } from "../lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "../components/avatar"
import { Section, SectionHeading } from "./section"
import { Stagger, StaggerItem } from "./motion"

export type TeamMember = {
  name: string
  role?: React.ReactNode
  /** A short line. Two sentences at most. */
  bio?: React.ReactNode
  /** A portrait element (`next/image`, `<img>`), or leave it for initials. */
  photo?: React.ReactNode
  photoSrc?: string
  /** Icon links — LinkedIn, GitHub. */
  links?: React.ReactNode
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
}

export type TeamCardProps = React.ComponentProps<"div"> & {
  member: TeamMember
  /** "portrait" uses a large square image; "row" is a compact avatar line. */
  variant?: "portrait" | "row"
}

function TeamCard({ className, member, variant = "portrait", ...props }: TeamCardProps) {
  if (variant === "row") {
    return (
      <div
        data-slot="team-card"
        className={cn("flex items-center gap-4", className)}
        {...props}
      >
        <Avatar className="size-12">
          {member.photoSrc ? <AvatarImage src={member.photoSrc} alt="" /> : null}
          <AvatarFallback>{initials(member.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-sm font-medium">{member.name}</p>
          {member.role ? <p className="text-muted-foreground text-sm">{member.role}</p> : null}
        </div>
        {member.links ? <div className="ml-auto flex gap-1">{member.links}</div> : null}
      </div>
    )
  }

  return (
    <div data-slot="team-card" className={cn("flex flex-col gap-4", className)} {...props}>
      <div className="bg-muted border-border aspect-square overflow-hidden rounded-xl border [&_img]:size-full [&_img]:object-cover">
        {member.photo ?? (
          <div className="text-muted-foreground flex size-full items-center justify-center font-mono text-3xl">
            {initials(member.name)}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-medium">{member.name}</p>
        {member.role ? <p className="text-brand text-sm">{member.role}</p> : null}
        {member.bio ? (
          <p className="text-muted-foreground mt-1 text-sm text-pretty">{member.bio}</p>
        ) : null}
        {member.links ? <div className="mt-2 flex gap-2">{member.links}</div> : null}
      </div>
    </div>
  )
}

export type TeamGridProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  members: TeamMember[]
  columns?: 2 | 3 | 4
  variant?: TeamCardProps["variant"]
  tone?: "default" | "muted" | "inverted"
}

const COLUMNS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
} as const

/**
 * The people page.
 *
 * ```tsx
 * <TeamGrid
 *   eyebrow="Team"
 *   title="Who you will actually work with"
 *   members={[{ name: "John Clarke", role: "Engineering", photoSrc: "/team/jc.jpg" }]}
 * />
 * ```
 */
function TeamGrid({
  className,
  eyebrow,
  title,
  description,
  members,
  columns = 4,
  variant = "portrait",
  tone = "default",
  ...props
}: TeamGridProps) {
  return (
    <Section data-slot="team-grid" tone={tone} width="wide" className={className} {...props}>
      {title ? (
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          className="mb-14"
        />
      ) : null}
      <Stagger className={cn("grid gap-8", COLUMNS[columns])}>
        {members.map((member, i) => (
          <StaggerItem key={i}>
            <TeamCard member={member} variant={variant} />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

export { TeamCard, TeamGrid }
