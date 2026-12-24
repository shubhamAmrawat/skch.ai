# sktch.ai v2

Turns a Figma flow, a sketch, a screenshot or a brief into a complete project that builds.

## Folders

| Folder            | Holds                                                     |
| ----------------- | --------------------------------------------------------- |
| `apps/web`        | Next.js web app                                           |
| `apps/api`        | Express API                                               |
| `packages/shared` | Request and response shapes used by both                  |
| `docs/decisions`  | One page for each major choice                            |
| `docs/notes`      | How each feature works, how it fails, interview questions |

## Run it

You need Node 22.18 or newer (24 recommended), pnpm, and a MongoDB database.

1. `pnpm install`
2. Copy `apps/api/.env.example` to `apps/api/.env` and set `MONGODB_URI`.
3. `pnpm dev`

The web app opens on http://localhost:3000. The API runs on http://localhost:4000, and http://localhost:4000/health/ready shows whether it can reach the database.

`pnpm check` runs everything that CI runs, except the dependency audit.

## Rules

- This repository is public. Secrets go in `.env`, never in code.
- Routes call services, and services call the data layer. Business rules never sit in a route.
- `pnpm check` passes before every push.
