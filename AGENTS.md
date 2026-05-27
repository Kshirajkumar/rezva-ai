# Repository Guidelines

## Project Structure & Module Organization
This repository is a Next.js 14 + TypeScript app.

- `src/app/`: App Router pages and route-level UI (for example `src/app/kitchen/page.tsx`).
- `src/components/`: Reusable React components (`PascalCase` files such as `ReservationsTable.tsx`).
- `src/lib/`: Shared utilities, DB access, and Supabase clients (`src/lib/supabase`, `src/lib/db`).
- `src/types/`: Shared TypeScript types/interfaces.
- `supabase/schema.sql`: Database schema source of truth.
- `project_context/`: Project planning/status docs (`GOAL.md`, `PROGRESS.md`).

## Build, Test, and Development Commands
Run commands from the repository root:

- `npm run dev`: Start local dev server.
- `npm run build`: Create production build.
- `npm run start`: Run the built app.
- `npm run lint`: Run Next.js/ESLint checks.

Use `npm ci` for clean dependency installs in CI or reproducible local setup.

## Coding Style & Naming Conventions
- Language: TypeScript (`.ts/.tsx`) with React 18 function components.
- Indentation: 2 spaces; keep imports grouped and sorted logically.
- Components: `PascalCase` filenames and exports.
- Variables/functions: `camelCase`.
- Constants: `UPPER_SNAKE_CASE` for true constants.
- Route folders in `src/app/`: lowercase, descriptive (`reservations`, `customers`).
- Prefer small, composable components and move shared logic to `src/lib`.

Run `npm run lint` before opening a PR.

## Testing Guidelines
There is currently no dedicated test framework configured in `package.json`. Until one is added:

- Treat `npm run lint` and `npm run build` as required pre-PR checks.
- Manually verify modified flows in relevant routes (for example `/reservations`, `/kitchen`).
- When introducing tests, place them near source as `*.test.ts`/`*.test.tsx` or under a `__tests__/` folder.

## Commit & Pull Request Guidelines
No local commit history is available in this workspace, so use this convention:

- Commit messages: imperative, concise, and scoped when useful (example: `feat(kitchen): add ticket status filter`).
- Keep commits focused; avoid mixing refactors with behavior changes.
- PRs should include:
  - What changed and why.
  - Any schema/env changes (`.env.local.example`, `supabase/schema.sql`).
  - Screenshots or short recordings for UI changes.
  - Verification steps (commands run and routes tested).

## Security & Configuration Tips
- Never commit secrets; keep local values in `.env.local`.
- Update `.env.local.example` when adding required environment variables.
- Use `src/lib/supabase/admin.ts` only in server-side contexts.
