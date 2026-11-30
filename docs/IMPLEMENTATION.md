# Implementation notes

## Verified existing backend contract (read-only audit)

The active `whatsapp-messages` Edge Function has `verify_jwt=false` and currently supports:
- `GET ?action=health`
- `GET ?action=contacts&limit=&offset=`
- `GET ?action=messages&contact_id=&limit=&offset=`
- `POST { action: "upsert_contact", wa_id, profile_name?, phone_number? }`
- `POST { action: "send_message", to, type, payload, idempotency_key }`

The function validates outbound types: text, image, video, audio, document, sticker, location, contacts, interactive, template, reaction. Media payloads require a Meta media ID or HTTPS link. Interactive payload validation is performed by the function.

The webhook persists inbound messages, statuses and normalized interactive replies. Realtime subscriptions are restricted to:
- `whatsapp_contact`
- `whatsapp_messages`
- `whatsapp_message_status_events`

## Known backend gaps (no active project changes)

1. **Public access risk:** no login is required by product decision and the existing messaging function has `verify_jwt=false`. Public users may read the shared inbox and invoke messaging operations. Do not deploy without explicit risk acceptance.
2. **Settings CRUD:** no safe settings read/update route exists. The frontend deliberately does not read `my_env` or expose server-side secrets.
3. **Interactive presets CRUD:** no CRUD route exists for `whatsapp_interactive_presets`; direct browser table access is not used. Presets UI remains informational.
4. **Status-event timeline:** status events exist and are in Realtime, but there is no read endpoint for event history. Only message status is displayed.
5. **Media lifecycle:** outgoing payloads can reference Meta media IDs or HTTPS links, but upload/download UI has no reviewed proxy contract.
6. **Contact lifecycle:** create and list are available; editing and deletion are not yet exposed in the UI.
7. **Pagination:** current UI loads the first 100 contacts and messages; pagination is not yet implemented.
8. **Dependency lockfile:** package versions are pinned in package.json, but package-lock.json could not be generated because the execution environment could not resolve npm/GitHub hosts. Generate and commit it from a network-enabled environment before release.

## Security and configuration

- Only Supabase URL and publishable/anon key may be placed in `VITE_*` variables.
- Never add service-role keys, Meta access tokens, app secrets, or webhook verification tokens to frontend code.
- No Supabase schema, RLS, grants, Edge Functions, secrets, Storage, or Realtime publication changes are part of this implementation.
