# WhatsApps

A mobile-first public WhatsApp Business Platform inbox built with React, Vite, TypeScript, and the existing Supabase backend.

## Project status

Initial implementation scaffold is being built against **PRD WhatsApp v1.0**.

- Frontend: React + Vite + TypeScript
- Backend: existing Supabase Edge Functions and database
- Messaging: Meta WhatsApp Cloud API through the existing `whatsapp-messages` Edge Function
- Realtime: only `whatsapp_contact`, `whatsapp_messages`, and `whatsapp_message_status_events`
- Authentication: none (public access, as explicitly required)
- Supabase project: read-only from this implementation; no schema, policy, function, secret, storage, or publication changes are permitted.

## Important public-access warning

This product intentionally has no login and exposes a shared inbox. Anyone who can reach the application may be able to view customer conversations and invoke public messaging operations. This is a material privacy and abuse risk. The frontend does not contain service-role credentials or Meta access tokens, but that does not make the public product private or abuse-resistant.

Do not deploy this application until the owner has reviewed and explicitly accepted these risks and verified the public Edge Function behavior and operational limits.

## Local development

1. Install Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env.local`.
3. Set the Supabase project URL and publishable/anon key.
4. Run `npm install`.
5. Run `npm run dev`.

See [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) for the integration contract and known backend gaps.

## Scope boundaries

This repository does not provision or mutate Supabase. No migrations are included. Existing backend gaps are documented rather than silently changing the active project.
