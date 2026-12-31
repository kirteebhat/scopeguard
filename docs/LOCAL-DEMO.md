# Local demo environment

A full ScopeGuard stack on your own machine, with demo accounts and data. It is separate from any
hosted Supabase project and from Vercel.

## Requirements

- Docker Desktop, running
- Node.js and `npm install` done

## Everyday use

```bash
npm run demo:start   # start the local Supabase containers (first run downloads the images)
npm run demo:reset   # wipe the LOCAL database, re-apply migrations, load the demo data
npm run demo:dev     # run the app at http://localhost:3100 against the local database
npm run demo:stop    # stop the containers (data is kept until the next reset)
```

`npm run demo:seed` loads the data without wiping. It does nothing if the data is already there.

`npm run dev` is unchanged: it still uses `.env.local`. The demo app uses port 3100 and its own build
folder (`.next-demo`), so both can run at once.

## Demo accounts

| Role | Email |
|---|---|
| Owner | `demo@scopeguard.local` |
| Manager | `manager@scopeguard.local` |
| Member | `member@scopeguard.local` |

Password for all three: `ScopeGuardDemo@2026!` (local only). The accounts are confirmed when created,
so no verification email is needed.

> [!IMPORTANT]
> These accounts and this password are for the local demo stack on your own machine, nothing else.
> - They are not production credentials. The repository is public, so treat the password as known to everyone.
> - Never reuse it for an account on a hosted Supabase project, or anywhere else.
> - The local demo must never connect to the production Supabase project.
> - Load only made-up data. Never copy real customer data into the demo.

## What gets loaded

Workspace "Northstar Studio" with four projects (USD, INR, EUR, GBP), deliverables, and change requests
in every state: draft, pending approval, approved, rejected, withdrawn, plus one that was revised.

To act as the client: open a pending change request, choose **Revoke & Generate New Link**, and open
that link in a private window.

## Safety rules built into the scripts

- Connection details come from `supabase status`, never from `.env.local`.
- Seeding and resetting refuse to run unless the API and database addresses are `127.0.0.1` or
  `localhost` (`scripts/demo/guard.mjs`, covered by `tests/unit/demo-guard.test.ts`).
- The reset command always passes `--local` to the Supabase CLI.
- The demo app blanks `RESEND_API_KEY`, so it sends no real email.

## Known limitations

These are app bugs that show up against a complete local database. They are not part of the demo setup.

- **Do not use "Send to Client".** It revokes the current approval link and then fails with
  "Unauthorized". Use **Revoke & Generate New Link** to get a working link again.
- **Team invitations are not saved.** The Team page reports success, but nothing is written to the
  database: the app passes `create_invitation` an argument it does not accept, then falls back to
  server memory. The three demo accounts are already members.
- Do not change a project's currency after a change has been approved: the dashboard stops loading.
  `npm run demo:reset` recovers it.
