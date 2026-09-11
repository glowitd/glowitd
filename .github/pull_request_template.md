## What this changes

<!-- One or two sentences. If it fixes an issue, link it. -->

## Why

<!-- The problem, not just the diff. Skip if it is obvious from the title. -->

## What you looked at

<!-- Component libraries fail visually, not in the type checker. What did you
     actually open and check? Both themes? Keyboard? The accessibility tree? -->

## Checklist

- [ ] `pnpm check` passes (typecheck + contrast audit)
- [ ] No raw colours, no `dark:` variants
- [ ] Story added or updated, covering the states that differ
- [ ] `pnpm registry:build` run and the result committed (if components changed)
- [ ] Exported component has a doc comment with a worked example
