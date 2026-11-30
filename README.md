# WhatsApps

A mobile-first public WhatsApp Business Platform inbox built with React, Vite, TypeScript, and the existing Supabase backend.

## Stack

- React 19 + Vite 7 + TypeScript
- Supabase JS client and existing Supabase Edge Functions
- Meta WhatsApp Cloud API through the existing `whatsapp-messages` Edge Function
- Mobile-first responsive layout
- No login, as explicitly approved in PRD v1.0

## Supabase frontend configuration

The frontend uses hardcoded project configuration in `src/lib/supabase/client.ts`:

- `supabaseUrl`: the Supabase project URL.
- `supabasePublishedKey`: the project's Supabase publishable API key.
- `messagesFunctionUrl`: derived from the project URL.

The publishable key is intentionally public and is included in the browser bundle. It identifies the project; it is not an authorization boundary. Never put a Supabase secret key, legacy service-role key, Meta access token, or other server secret in frontend source code.

The active `whatsapp-messages` Edge Function currently has JWT verification disabled and uses server-side service-role credentials without validating the incoming publishable key or requiring user authentication. Therefore, hardcoding a publishable key does not secure this public endpoint. Anyone who can reach it may be able to read or modify WhatsApp data and send messages. This remains a critical, separately accepted public-access risk; no Supabase backend changes are part of this frontend configuration update.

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
3. Under **Settings → Secrets and variables → Actions → Variables**, add repository variable `GITHUB_PAGES_ENABLED` with value `true`.

No Supabase URL or publishable-key GitHub Variables are required because these values are hardcoded in the frontend source.

The `GITHUB_PAGES_ENABLED` variable is a deliberate deployment gate. Until it is exactly `true`, CI still runs but the Pages artifact upload and deployment jobs are skipped.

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
2. Run `npm install`.
3. Run `npm run dev`.

No `.env.local` file is required for Supabase project configuration.

Commands: `npm run build`, `npm run typecheck`, `npm test`.

## Supabase change boundary

The active Supabase project is read-only for this work. No schema, migration, RLS, grants, Edge Function, secret, Storage, or Realtime publication changes were made or are authorized.
