# WhatsApps

A mobile-first public WhatsApp Business Platform inbox built with React, Vite, TypeScript, and the existing Supabase backend.

## Stack

- React 19 + Vite 7 + TypeScript
- Supabase JS client and existing Supabase Edge Functions
- Meta WhatsApp Cloud API through the existing `whatsapp-messages` Edge Function
- Mobile-first responsive layout
- No login, as explicitly approved in PRD v1.0

## Current implementation

- Conversation and contact list
- Contact creation through the existing Edge Function
- Message timeline and text sending
- Realtime subscriptions to exactly three approved tables
- Connection/settings status view
- Interactive preset gap surfaced in the UI
- Validation unit tests

See [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) for the verified backend contract and incomplete areas.

## Continuous integration and GitHub Pages

The workflow at [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pushes and pull requests targeting `main`, and can also be started manually.

The build job performs:

1. Node.js 22.12.0 setup
2. Dependency installation
3. TypeScript typecheck
4. Unit tests
5. Vite production build

The deploy job depends on the build job and therefore runs only after typecheck, tests, and production build succeed. Pull requests never deploy. Deployment is limited to `main`.

### Enable GitHub Pages deployment

Before enabling deployment:

1. Open repository **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Under **Settings → Secrets and variables → Actions → Variables**, add:
   - `VITE_SUPABASE_URL`: Supabase project URL.
   - `VITE_SUPABASE_ANON_KEY`: Supabase publishable/anon key.
   - `VITE_WHATSAPP_MESSAGES_FUNCTION_URL`: URL of the existing `whatsapp-messages` Edge Function.
4. Add repository variable `GITHUB_PAGES_ENABLED` with value `true` only after Pages source and all three frontend variables have been configured.

The `GITHUB_PAGES_ENABLED` variable is a deliberate deployment gate. Until it is exactly `true`, CI still runs but the Pages artifact upload and deployment jobs are skipped. This prevents an initial push from attempting deployment before the repository settings are ready.

The expected project Pages URL is:

`https://applestoree.github.io/whatsapps/`

The Vite configuration uses `base: "/whatsapps/"` for this project-site path.

### Dependency lockfile

The repository currently has no committed `package-lock.json`, so CI uses `npm install`. A lockfile must be generated and committed from a network-enabled environment before changing CI to `npm ci`. Do not fabricate or hand-author a lockfile.

### Deployment behavior

- Push to `main`: CI runs; deployment runs only when the deployment gate is enabled and CI succeeds.
- Pull request to `main`: CI only; no deployment.
- Manual workflow dispatch: deployment is possible only when run against `main` and the deployment gate is enabled.
- A failed typecheck, test, or production build prevents deployment.

## Critical public-access warning

This product intentionally has no login and uses a shared inbox. Anyone who can reach the application may be able to view customer conversations and invoke public messaging operations. This is a material privacy and abuse risk. Keeping service-role and Meta secrets server-side does not make the public product private or abuse-resistant.

The owner must review and explicitly accept these risks and independently verify public Edge Function behavior, rate limits, and operational controls before enabling public deployment.

## Local development

1. Use Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env.local`.
3. Set the Supabase project URL and publishable/anon key.
4. Run `npm install`.
5. Run `npm run dev`.

Commands: `npm run build`, `npm run typecheck`, `npm test`.

## Supabase change boundary

The active Supabase project is read-only for this work. No schema, migration, RLS, grants, Edge Function, secret, Storage, or Realtime publication changes were made or are authorized.
