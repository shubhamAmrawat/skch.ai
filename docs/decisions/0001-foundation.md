# 0001. Foundation choices

Date: 24 December 2026

## Decision

- **One repository** with pnpm workspaces and Turborepo. The web app and API share types, so a changed response breaks the build instead of breaking in production.
- **Empty `v2` branch** in the existing repository. V1 stays live on `main`. The two branches are never merged. At launch, the hosting is pointed at `v2`.
- **TypeScript 6.0**, not 7. typescript-eslint 8.77 supports versions below 6.1 only.
- **Express 5 and MongoDB**, which the author knows well. MongoDB has no row-level security, so one data layer will add the workspace to every query.
- **No Redis yet.** The job queue will be stored in MongoDB to avoid paying for another service.

## What this costs us

- Workspace separation depends on our own data layer, so it needs a test on every route.
- A queue in MongoDB handles less load than Redis. It sits behind an interface so it can be replaced.
