# ADR-0021: Security upgrades: Vite, Papa Parse and parse5

- Status: Accepted (approved by the maintainer on 2026-12-26)
- Date: 2026-12-26

## Context

`pnpm audit`, which CI runs (ADR-0016), reported three advisories against the pinned versions:

| Advisory | Package | Severity | Reaches users? |
| --- | --- | --- | --- |
| GHSA-p4f5-76q4-ffq7 | vite 8.3.3 | critical | No: the development server, when exposed to a network |
| GHSA-2m3w-6mh6-8j3w | papaparse 5.7.0 | high | Yes: a one-column quoted CSV freezes parsing |
| GHSA-wp8c-jm64-5g84 | parse5 8.0.1 | high | No: only through jsdom in tests |

## Decision

These supersede the Vite and Papa Parse rows of ADR-0006. Each version fixes its advisory and
was published more than 14 days before adoption, so no age exception is needed. Checked on
registry.npmjs.org on 2026-12-26; integrity is recorded in the lockfile.

| Package | From | To | Published | License |
| --- | --- | --- | --- | --- |
| vite | 8.3.3 | 8.3.8 | 2026-11-11 | MIT |
| papaparse | 5.7.0 | 5.7.1 | 2026-11-11 | MIT |
| parse5 (override) | 8.0.1 | 8.1.1 | 2026-11-07 | MIT |

`@types/papaparse` stays at 5.5.2 (ADR-0008).

## Consequences

- The parse5 override in `pnpm-workspace.yaml` is removed once jsdom requires a patched
  version itself.

## Governance (how the decision is enforced)

- `pnpm audit` in CI fails on any known advisory.
- `packages/io/src/csv-stream-quoted.test.ts` fails if Papa Parse becomes quadratic again.

## Notes

Newer releases of all three exist. The smallest patched step was chosen for Vite, and
papaparse 5.7.2 was 12 days old on the adoption date.
