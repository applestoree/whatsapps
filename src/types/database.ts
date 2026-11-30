export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Contact {
  id: string;
  wa_id: string;
  profile_name: string | null;
  phone_number: string | null;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  contact_id: string | null;
  meta_message_id: string | null;
  from_number: string | null;
  to_number: string | null;
  direction: "inbound" | "outbound";
  message_type: string | null;
  text_body: string | null;
  status: "received" | "accepted" | "sent" | "delivered" | "read" | "failed" | "deleted" | "unknown" | string;
  message_timestamp: string | null;
  status_timestamp: string | null;
  media_id: string | null;
  meta_payload: Record<string, Json>;
  idempotency_key: string | null;
  created_at: string;
  updated_at: string;
}

export interface MessageInteraction {
  id: string;
  message_id: string;
  context_message_id: string | null;
  interaction_type: "button_reply" | "list_reply" | "nfm_reply";
  selected_id: string | null;
  selected_title: string | null;
  selected_description: string | null;
  flow_name: string | null;
  response_data: Record<string, Json>;
  created_at: string;
}

export interface StatusEvent {
  id: string;
  meta_message_id: string;
  status: "sent" | "delivered" | "read" | "failed";
  status_timestamp: string | null;
  recipient_id: string | null;
  errors: Json;
  payload: Record<string, Json>;
  processed_at: string | null;
  created_at: string;
}

export interface InteractivePreset {
  id: string;
  name: string;
  description: string | null;
  interactive_type: "button" | "list" | "product" | "product_list" | "flow";
  payload: Record<string, Json>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApiRequest {
  id: string;
  name: string;
  collection: string | null;
  request: Record<string, Json>;
  params: Json[];
  authorization: Record<string, Json>;
  headers: Json[];
  body: Record<string, Json>;
  script: Record<string, Json>;
  test: Record<string, Json>;
  setting: Record<string, Json>;
  created_at: string;
  updated_at: string;
}

export interface MyEnv {
  id: number;
  created_at: string;
  name: string | null;
  value: string | null;
}

export type MessageType =
  | "text"
  | "image"
  | "video"
  | "audio"
  | "document"
  | "sticker"
  | "location"
  | "contacts"
  | "interactive"
  | "template"
  | "reaction";
