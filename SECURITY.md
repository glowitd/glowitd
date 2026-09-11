# Security policy

## Supported versions

Glow is pre-1.0. Only the latest minor release receives security fixes.

## Reporting a vulnerability

**Do not open a public issue.**

Report vulnerabilities through
[GitHub's private advisory form](https://github.com/glowitd/glowitd/security/advisories/new).
We aim to acknowledge within three working days and to ship a fix or a mitigation
within fourteen.

## What is in scope

Glow is a component library: it renders markup and ships CSS. The things most worth
reporting are therefore:

- **Cross-site scripting** through a component prop — anywhere untrusted content can
  reach `dangerouslySetInnerHTML`, an `href`, or a style value.
- **Account enumeration or credential leakage** in the auth components. The error copy
  deliberately does not distinguish "no such account" from "wrong password"; a change
  that undoes that is a security bug, not a copy preference.
- **Supply-chain issues** — a dependency with a known advisory, or a build script that
  reaches the network.

## What is out of scope

- Anything requiring the attacker to control the application's own source code.
- The demo content under `apps/docs/app/demo`, which is deliberately fictional and
  ships no real credentials or endpoints.
- Server-side concerns. Glow never talks to a network: the auth components take
  callbacks, and `createBetterAuthHandlers` is a thin adapter. Password policy, rate
  limiting and session handling are your server's job.
