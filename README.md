# Expensify

Personal finance tracker: expenses, income, budgets, recurring expenses, debts
and reports, in Nepali rupees and the user's own timezone.

## Features

- **Expenses**: add, edit, categorize (in bulk too), search and filter; soft delete with a trash to restore or purge
- **Income**: per month, with what you saved against spending; CSV export
- **Budgets**: overall and per category; alerts in the navbar bell at 80% and over 100%
- **Recurring expenses**: weekly or monthly, posted automatically when due
- **Debts**: borrowed/lent with simple monthly interest, payments and installment calculator
- **Reports**: daily/weekly/monthly/yearly/custom range, PDF and CSV
- **Settings**: categories, timezone, full data export (JSON), account deletion
- **Admin**: roles (USER / ADMIN / SUPER_ADMIN), change users' email or password, with an audit log

## Stack

Next.js (App Router, Server Actions), Tailwind + shadcn/ui (Base UI),
PostgreSQL + Prisma, Clerk for auth.

## Setup

Requires Node 24 and pnpm 10.

```sh
pnpm install
cp .env.example .env    # fill in the values (see below)
pnpm db:migrate         # apply migrations
pnpm dev                # http://localhost:3000
```

| Variable | What it is |
| --- | --- |
| `DATABASE_URL` | Postgres connection used by the app (pooled) |
| `DIRECT_URL` | Direct Postgres connection used for migrations |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | From the Clerk dashboard |
| `SUPER_ADMIN_EMAILS` | Comma-separated emails that are always super admin |

## Scripts

| Command | Does |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm build` | Generate Prisma client + production build (does **not** migrate) |
| `pnpm db:migrate` | Apply pending migrations by hand |
| `vercel-build` | What Vercel runs: migrates first on **production** deploys only, then `pnpm build`. Needs `DIRECT_URL` in Vercel's Production env |
| `pnpm typecheck` / `pnpm lint` | Static checks |
| `pnpm check` | Runs every `lib/**/*.check.ts` self-check |

CI (`.github/workflows/ci.yml`) runs typecheck, lint and checks on pushes to
`main` and on pull requests.

## Docs

- `docs/SystemDesign.md`: architecture review and the list of known issues
- `docs/Bugs.md`: bug reports and their status
- `docs/todo.md`: what's next
