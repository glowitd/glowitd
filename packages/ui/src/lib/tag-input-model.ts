// The strings and pure helpers behind `TagInput`. No "use client", so a
// Server Component can import `TAG_INPUT_LABELS` and lay its own over it.

/**
 * Every string a `TagInput` shows or announces. A name in braces is a
 * template: `{tag}` is a tag as the person sees it, `{reason}` why it was not
 * added, and `{max}` the `maxTags` limit. Templates rather than functions, so
 * a Server Component can pass `labels`.
 */
export type TagInputLabels = {
  /** Each chip's remove button. */
  remove: string
  /** Announced when a tag is added. */
  added: string
  /** Announced when a tag is removed. */
  removed: string
  /** Shown under the field, and announced, when a tag is refused. */
  refused: string
  /** The `{reason}` for a tag already in the list. */
  duplicate: string
  /** The `{reason}` for a tag past `maxTags`. */
  limit: string
  /** The name of the suggestions list. */
  suggestions: string
  /** Beside the spinner while `loading` is set. */
  loading: string
}

/** A `labels` prop: any of `TAG_INPUT_LABELS`, the rest default. */
export type TagInputLabelsInput = Partial<TagInputLabels>

/**
 * The default English strings of `TagInput`. Pass the ones you change as
 * `labels`; `TagInput` lays them over these.
 *
 * ```tsx
 * <TagInput
 *   aria-label="Schlagwörter"
 *   labels={{
 *     remove: "{tag} entfernen",
 *     added: "{tag} hinzugefügt",
 *     removed: "{tag} entfernt",
 *     refused: "{tag} nicht hinzugefügt: {reason}",
 *     duplicate: "schon vorhanden",
 *     limit: "höchstens {max}",
 *   }}
 * />
 * ```
 */
export const TAG_INPUT_LABELS: TagInputLabels = {
  remove: "Remove {tag}",
  added: "Added {tag}",
  removed: "Removed {tag}",
  refused: "{tag} not added: {reason}",
  duplicate: "already added",
  limit: "the limit is {max}",
  suggestions: "Suggestions",
  loading: "Loading…",
}

/** Fill a label template; a name with no value is left as it is, so a typo shows. */
export function fillTagLabel(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name]
    return value === undefined ? match : String(value)
  })
}

/** What pasted text splits on, besides any one-character `delimiters`. */
const PASTE_SEPARATORS = [",", ";", "\n", "\r"]

/** Escapes a character for a regular expression character class. */
function classChar(char: string) {
  return char.replace(/[\\\]^-]/g, "\\$&")
}

/**
 * Splits text on separators, trimming each part and dropping empty ones.
 * Used for pasted text (commas, semicolons, new lines and the one-character
 * delimiters) and for typed text holding a delimiter.
 */
export function splitTags(text: string, separators: string[]): string[] {
  const chars = Array.from(new Set(separators.filter((s) => s.length === 1)))
  if (chars.length === 0) return text.trim() ? [text.trim()] : []
  const pattern = new RegExp(`[${chars.map(classChar).join("")}]`)
  return text
    .split(pattern)
    .map((part) => part.trim())
    .filter(Boolean)
}

/** The separators pasted text splits on, for the given `delimiters`. */
export function pasteSeparators(delimiters: string[]): string[] {
  return [...PASTE_SEPARATORS, ...delimiters.filter((d) => d.length === 1)]
}

/** One tag the person tried to add, and why it was refused. */
export type TagRefusal = { tag: string; reason: string }

export type AddTagsOptions = {
  /** Runs first on typed text, after trimming. */
  transform?: (text: string) => string
  validate?: (tag: string) => string | null | undefined
  allowDuplicates?: boolean
  maxTags?: number
  /** Maps typed text to a suggestion's value, or returns it unchanged. */
  resolve?: (tag: string) => string
  /** Skip `transform`, for a value that is already canonical, such as a picked suggestion. */
  raw?: boolean
  labels: Pick<TagInputLabels, "duplicate" | "limit">
}

/**
 * Checks each candidate in order against the list as it grows, so a pasted
 * list cannot sneak a duplicate or a tag past `maxTags`. Returns the new list,
 * the tags added, and the ones refused with their reasons.
 */
export function addTags(current: string[], candidates: string[], options: AddTagsOptions) {
  const { transform, validate, allowDuplicates = false, maxTags, resolve, raw = false, labels } = options
  const next = [...current]
  const added: string[] = []
  const refused: TagRefusal[] = []

  for (const candidate of candidates) {
    const text = raw ? candidate : (transform ? transform(candidate.trim()) : candidate).trim()
    if (!text) continue
    const tag = resolve ? resolve(text) : text
    if (!allowDuplicates && next.includes(tag)) {
      refused.push({ tag, reason: labels.duplicate })
      continue
    }
    if (maxTags !== undefined && next.length >= maxTags) {
      refused.push({ tag, reason: fillTagLabel(labels.limit, { max: maxTags }) })
      continue
    }
    const problem = validate?.(tag)
    if (problem) {
      refused.push({ tag, reason: problem })
      continue
    }
    next.push(tag)
    added.push(tag)
  }

  return { next, added, refused }
}
