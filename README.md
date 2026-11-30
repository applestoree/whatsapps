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

## Continuous integration

The GitHub Actions workflow at [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pushes and pull requests targeting `main`, and can also be started manually. It performs:

1. Node.js setup
2. Dependency installation
3. TypeScript typecheck
4. Unit tests
5. Vite production build

This workflow is CI only. It does not deploy the application or configure GitHub Pages. Since this repository currently has no committed `package-lock.json`, the workflow uses `npm install`; commit a lockfile in a later dependency-management change before switching the workflow to `npm ci`.

## Critical public-access warning

This product intentionally has no login and uses a shared inbox. Anyone who can reach the application may be able to view customer conversations and invoke public messaging operations. This is a material privacy and abuse risk. Keeping service-role and Meta secrets server-side does not make the public product private or abuse-resistant.

Do not deploy until the owner has reviewed and explicitly accepted these risks and independently verified public Edge Function behavior, rate limits, and operational controls.

## Local development

1. Use Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env.local`.
3. Set the Supabase project URL and publishable/anon key.
4. Run `npm install`.
5. Run `npm run dev`.

Commands: `npm run build`, `npm run typecheck`, `npm test`.

## Supabase change boundary

The active Supabase project is read-only for this work. No schema, migration, RLS, grants, Edge Function, secret, Storage, or Realtime publication changes were made or are authorized.
