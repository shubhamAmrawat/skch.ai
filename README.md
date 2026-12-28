# sktch.ai v2

Turns a Figma flow, a sketch, a screenshot or a brief into a complete project that builds.

## Folders

| Folder           | Holds                                                     |
| ---------------- | --------------------------------------------------------- |
| `apps/web`       | Next.js web app                                           |
| `docs/decisions` | One page for each major choice                            |
| `docs/notes`     | How each feature works, how it fails, interview questions |

The API is being built step by step in `apps/api`.

## Run it

You need Node 22.18 or newer (24 recommended) and pnpm.

1. `pnpm install`
2. `pnpm dev`

The web app opens on http://localhost:3000.

`pnpm check` runs everything that CI runs, except the dependency audit.

## Rules

- This repository is public. Secrets go in `.env`, never in code.
- Routes call services, and services call the data layer. Business rules never sit in a route.
- `pnpm check` passes before every push.
