import type { Contact, Message, MessageType } from "../types/database";
import { apiRequest } from "./http";

export interface ListResponse<T> {
  data: T[];
  limit: number;
  offset: number;
}

interface SendResponse {
  data: {
    id: string;
    meta_message_id: string | null;
    status: string;
    created_at?: string;
  };
  replayed?: boolean;
  meta?: Record<string, unknown>;
}

export const whatsappApi = {
  contacts: (limit = 100, offset = 0) =>
    apiRequest<ListResponse<Contact>>(
      "?action=contacts&limit=" + limit + "&offset=" + offset,
    ),

  messages: (contactId?: string, limit = 100, offset = 0) =>
    apiRequest<ListResponse<Message>>(
      "?action=messages&limit=" +
        limit +
        "&offset=" +
        offset +
        (contactId ? "&contact_id=" + encodeURIComponent(contactId) : ""),
    ),

  upsertContact: (wa_id: string, profile_name?: string) =>
    apiRequest<{ data: Contact }>("", {
      method: "POST",
      body: JSON.stringify({ action: "upsert_contact", wa_id, profile_name }),
    }),

  send: (
    to: string,
    type: MessageType,
    payload: unknown,
    idempotency_key: string,
  ) =>
    apiRequest<SendResponse>("", {
      method: "POST",
      body: JSON.stringify({ action: "send_message", to, type, payload, idempotency_key }),
    }),

  health: () => apiRequest<{ ok: boolean; service: string }>("?action=health"),
};
