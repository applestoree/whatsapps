import { useState, type FormEvent } from "react";
import {
  MessageCircle,
  Users,
  SlidersHorizontal,
  Settings,
  Search,
  Plus,
  ArrowLeft,
  Send,
  RefreshCw,
  AlertTriangle,
  CheckCheck,
  Clock3,
  Paperclip,
  MoreHorizontal,
} from "lucide-react";
import { useInbox } from "../hooks/useInbox";
import { whatsappApi } from "../services/whatsapp";
import { isSupabaseConfigured } from "../lib/supabase/client";
import type { Contact, Json, Message, MessageType } from "../types/database";

type Page = "chats" | "contacts" | "presets" | "settings";

interface InteractiveReplyView {
  subtype: string;
  id: string | null;
  title: string | null;
  description: string | null;
  name: string | null;
  response_json: Json | undefined;
}

const initials = (value: string) =>
  value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

const formatTime = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
};

const contactName = (contact: Contact) =>
  contact.profile_name || contact.phone_number || contact.wa_id;

function readInteractiveReply(message: Message): InteractiveReplyView | null {
  const normalized = message.meta_payload?._normalized;
  if (!normalized || typeof normalized !== "object" || Array.isArray(normalized)) {
    return null;
  }

  const reply = (normalized as Record<string, Json>).interactive_reply;
  if (!reply || typeof reply !== "object" || Array.isArray(reply)) return null;

  const data = reply as Record<string, Json>;
  return {
    subtype: typeof data.subtype === "string" ? data.subtype : "interactive_reply",
    id: typeof data.id === "string" ? data.id : null,
    title: typeof data.title === "string" ? data.title : null,
    description:
      typeof data.description === "string" ? data.description : null,
    name: typeof data.name === "string" ? data.name : null,
    response_json: data.response_json,
  };
}

function latestStatusDetails(message: Message): string | undefined {
  const event = message.meta_payload?.latest_status_event;
  if (!event || typeof event !== "object" || Array.isArray(event)) {
    return undefined;
  }
  return JSON.stringify(event);
}

function renderResponseData(value: Json | undefined): string | null {
  if (value === undefined || value === null) return null;
  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

export function App() {
  const [page, setPage] = useState<Page>("chats");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [compose, setCompose] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [contactNameInput, setContactNameInput] = useState("");
  const [creating, setCreating] = useState(false);
  const [messageType, setMessageType] = useState<MessageType>("text");
  const [structuredPayload, setStructuredPayload] = useState(
    '{"body":"Message body"}',
  );

  const {
    contacts,
    conversation,
    conversationLoading,
    hasMoreConversation,
    loadOlder,
    loading,
    error,
    refresh,
    lastMessageByContact,
  } = useInbox(selectedId);

  const selected = contacts.find((contact) => contact.id === selectedId) ?? null;

  const visibleContacts = contacts
    .filter((contact) =>
      (contactName(contact) + " " + contact.wa_id)
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
    .sort(
      (a, b) =>
        Date.parse(
          lastMessageByContact.get(b.id)?.message_timestamp ?? b.updated_at,
        ) -
        Date.parse(
          lastMessageByContact.get(a.id)?.message_timestamp ?? a.updated_at,
        ),
    );

  async function sendMessage() {
    if (!selected || sending) return;

    let payload: unknown;
    if (messageType === "text") {
      if (!compose.trim()) return;
      payload = { body: compose.trim(), preview_url: false };
    } else {
      try {
        payload = JSON.parse(structuredPayload);
      } catch {
        setNotice("Payload harus berupa JSON yang valid.");
        return;
      }
    }

    setSending(true);
    setNotice(null);
    try {
      await whatsappApi.send(
        selected.wa_id,
        messageType,
        payload,
        crypto.randomUUID(),
      );
      setCompose("");
      await refresh();
    } catch (cause) {
      setNotice(
        cause instanceof Error ? cause.message : "Pesan gagal dikirim.",
      );
    } finally {
      setSending(false);
    }
  }

  async function addContact(event: FormEvent) {
    event.preventDefault();
    if (!/^\d{6,20}$/.test(phone.trim())) {
      setNotice("Nomor WhatsApp harus 6–20 digit.");
      return;
    }

    setCreating(true);
    try {
      const result = await whatsappApi.upsertContact(
        phone.trim(),
        contactNameInput.trim() || undefined,
      );
      setSelectedId(result.data.id);
      setPhone("");
      setContactNameInput("");
      setPage("chats");
      await refresh();
    } catch (cause) {
      setNotice(
        cause instanceof Error ? cause.message : "Kontak gagal dibuat.",
      );
    } finally {
      setCreating(false);
    }
  }

  const navigate = (nextPage: Page) => {
    setPage(nextPage);
    setSelectedId(null);
    setNotice(null);
  };

  return (
    <main className="app-shell">
      <aside
        className={
          "sidebar" + (selectedId && page === "chats" ? " sidebar-hidden" : "")
        }
      >
        <header className="brandbar">
          <div className="brand-mark">
            <MessageCircle size={22} />
          </div>
          <div>
            <strong>WhatsApps</strong>
            <span>Business inbox</span>
          </div>
          <button
            className="icon-button"
            aria-label="Refresh"
            onClick={() => void refresh()}
          >
            <RefreshCw size={18} />
          </button>
        </header>

        <div className="privacy-warning">
          <AlertTriangle size={16} />
          <span>
            Public inbox — conversations are visible to anyone with access.
          </span>
        </div>

        <div className="search-wrap">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search conversations"
          />
        </div>

        <nav className="primary-nav">
          <button
            className={page === "chats" ? "active" : ""}
            onClick={() => navigate("chats")}
          >
            <MessageCircle />
            Chats
          </button>
          <button
            className={page === "contacts" ? "active" : ""}
            onClick={() => navigate("contacts")}
          >
            <Users />
            Contacts
          </button>
          <button
            className={page === "presets" ? "active" : ""}
            onClick={() => navigate("presets")}
          >
            <SlidersHorizontal />
            Interactive presets
          </button>
          <button
            className={page === "settings" ? "active" : ""}
            onClick={() => navigate("settings")}
          >
            <Settings />
            Settings
          </button>
        </nav>

        {page === "contacts" && (
          <form className="new-contact" onSubmit={addContact}>
            <strong>Add contact</strong>
            <input
              value={contactNameInput}
              onChange={(event) => setContactNameInput(event.target.value)}
              placeholder="Contact name (optional)"
              maxLength={200}
            />
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="WhatsApp number, e.g. 60123456789"
              inputMode="numeric"
            />
            <button className="primary-button" disabled={creating}>
              <Plus size={16} />
              {creating ? "Saving…" : "Save contact"}
            </button>
          </form>
        )}

        <section className="contact-list">
          <div className="section-heading">
            {page === "contacts" ? "ALL CONTACTS" : "RECENT CONVERSATIONS"}
            <span>{visibleContacts.length}</span>
          </div>

          {loading ? (
            <div className="empty-state">Loading inbox…</div>
          ) : (
            visibleContacts.map((contact) => {
              const last = lastMessageByContact.get(contact.id);
              return (
                <button
                  key={contact.id}
                  className={
                    "contact-row" +
                    (selectedId === contact.id ? " selected" : "")
                  }
                  onClick={() => {
                    setPage("chats");
                    setSelectedId(contact.id);
                  }}
                >
                  <div className="avatar">{initials(contactName(contact))}</div>
                  <div className="contact-copy">
                    <strong>{contactName(contact)}</strong>
                    <span>
                      {last?.text_body || last?.message_type || contact.wa_id}
                    </span>
                  </div>
                  <time>
                    {formatTime(last?.message_timestamp ?? contact.updated_at)}
                  </time>
                </button>
              );
            })
          )}

          {!loading && visibleContacts.length === 0 && (
            <div className="empty-state">No contacts yet.</div>
          )}
        </section>
      </aside>

      <section
        className={
          "workspace" +
          (selectedId && page === "chats" ? " workspace-visible" : "")
        }
      >
        {page === "presets" ? (
          <div className="settings-page">
            <div className="page-title">
              <SlidersHorizontal />
              <div>
                <h1>Interactive presets</h1>
                <p>Reply Buttons, Lists, Products and Flows.</p>
              </div>
            </div>
            <div className="gap-card">
              <AlertTriangle />
              <div>
                <strong>Backend integration gap</strong>
                <p>
                  The existing Edge Function has no CRUD endpoint for{" "}
                  <code>whatsapp_interactive_presets</code>. This feature stays
                  disabled until a separate backend change is approved.
                </p>
              </div>
            </div>
          </div>
        ) : page === "settings" ? (
          <div className="settings-page">
            <div className="page-title">
              <Settings />
              <div>
                <h1>Settings</h1>
                <p>Connection and application configuration.</p>
              </div>
            </div>
            <div className="settings-card">
              <div className="setting-line">
                <span>Supabase client</span>
                <b className={isSupabaseConfigured ? "status-ok" : "status-bad"}>
                  {isSupabaseConfigured ? "Configured" : "Missing environment"}
                </b>
              </div>
              <div className="setting-line">
                <span>WhatsApp Edge Function</span>
                <b>Existing project · read-only</b>
              </div>
              <div className="setting-line">
                <span>Authentication</span>
                <b>Public / no login</b>
              </div>
              <div className="setting-line">
                <span>Realtime</span>
                <b>3 approved tables only</b>
              </div>
              <p className="muted">
                Meta credentials remain server-side. This UI cannot view or edit
                secrets.
              </p>
            </div>
            <div className="gap-card">
              <AlertTriangle />
              <div>
                <strong>Configuration management gap</strong>
                <p>
                  The active Edge Function exposes no safe settings read/update
                  API. The frontend will not query <code>my_env</code> directly
                  or expose server secrets.
                </p>
              </div>
            </div>
          </div>
        ) : selected && page === "chats" ? (
          <div className="chat-panel">
            <header className="chat-header">
              <button
                className="icon-button mobile-back"
                onClick={() => setSelectedId(null)}
                aria-label="Back"
              >
                <ArrowLeft />
              </button>
              <div className="avatar">{initials(contactName(selected))}</div>
              <div className="chat-title">
                <strong>{contactName(selected)}</strong>
                <span>{selected.wa_id}</span>
              </div>
              <button className="icon-button" aria-label="More">
                <MoreHorizontal />
              </button>
            </header>

            <div className="message-list">
              {hasMoreConversation && (
                <button
                  className="load-older-button"
                  onClick={loadOlder}
                  disabled={conversationLoading}
                >
                  {conversationLoading ? "Loading…" : "Load older messages"}
                </button>
              )}

              {conversationLoading && conversation.length === 0 && (
                <div className="empty-state">Loading messages…</div>
              )}

              {conversation.map((message) => {
                const interactiveReply = readInteractiveReply(message);
                const statusDetails = latestStatusDetails(message);
                const responseData = interactiveReply
                  ? renderResponseData(interactiveReply.response_json)
                  : null;

                return (
                  <div
                    key={message.id}
                    className={"message-row " + message.direction}
                  >
                    <div className="bubble">
                      {interactiveReply ? (
                        <div className="interactive-reply">
                          <span className="interactive-reply-type">
                            {interactiveReply.subtype.replace(/_/g, " ")}
                          </span>
                          <strong>
                            {interactiveReply.title ||
                              interactiveReply.name ||
                              "Interactive reply"}
                          </strong>
                          {interactiveReply.id && (
                            <span className="interactive-reply-id">
                              ID: {interactiveReply.id}
                            </span>
                          )}
                          {interactiveReply.description && (
                            <p>{interactiveReply.description}</p>
                          )}
                          {responseData && (
                            <pre className="interactive-response">
                              {responseData}
                            </pre>
                          )}
                        </div>
                      ) : message.text_body ? (
                        <p>{message.text_body}</p>
                      ) : (
                        <div className="attachment-label">
                          <Paperclip size={15} />
                          {message.message_type || "Message"}
                          {message.media_id ? " · media " + message.media_id : ""}
                        </div>
                      )}

                      <div className="message-meta">
                        <time>
                          {formatTime(
                            message.message_timestamp ?? message.created_at,
                          )}
                        </time>
                        {message.direction === "outbound" && (
                          <span
                            className={"message-status status-" + message.status}
                            title={statusDetails || "Latest known message status"}
                          >
                            {message.status === "read" ||
                            message.status === "delivered" ? (
                              <CheckCheck size={13} />
                            ) : (
                              <Clock3 size={12} />
                            )}
                            {message.status}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {!conversationLoading && conversation.length === 0 && (
                <div className="empty-state">
                  No messages in this conversation.
                </div>
              )}
            </div>

            {notice && <div className="inline-notice">{notice}</div>}

            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage();
              }}
            >
              <select
                aria-label="Message type"
                value={messageType}
                onChange={(event) =>
                  setMessageType(event.target.value as MessageType)
                }
              >
                <option value="text">Text</option>
                <option value="image">Image</option>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="document">Document</option>
                <option value="sticker">Sticker</option>
                <option value="location">Location</option>
                <option value="contacts">Contacts</option>
                <option value="interactive">Interactive</option>
                <option value="template">Template</option>
                <option value="reaction">Reaction</option>
              </select>

              {messageType === "text" ? (
                <input
                  value={compose}
                  onChange={(event) => setCompose(event.target.value)}
                  placeholder="Write a message…"
                  maxLength={4096}
                />
              ) : (
                <textarea
                  aria-label="WhatsApp message JSON payload"
                  value={structuredPayload}
                  onChange={(event) => setStructuredPayload(event.target.value)}
                  rows={2}
                  spellCheck={false}
                />
              )}

              <button
                className="send-button"
                disabled={
                  sending ||
                  (messageType === "text"
                    ? !compose.trim()
                    : !structuredPayload.trim())
                }
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </form>

            <div className="composer-note">
              Non-text types require a valid Meta payload. Media requires an
              existing Meta media ID or HTTPS link.
            </div>
          </div>
        ) : (
          <div className="welcome-panel">
            <div className="welcome-icon">
              <MessageCircle size={42} />
            </div>
            <h1>
              {page === "contacts" ? "Your contacts" : "Your conversations"}
            </h1>
            <p>
              Select a conversation to view messages, or add a contact to get
              started.
            </p>
            <button
              className="primary-button"
              onClick={() => navigate("contacts")}
            >
              <Plus size={17} />
              Add a contact
            </button>
          </div>
        )}
      </section>

      {notice && page !== "chats" && (
        <div className="toast-error" role="alert">
          {notice}
        </div>
      )}

      {error && (
        <div className="toast-error" role="alert">
          {error}
          <button onClick={() => void refresh()}>Retry</button>
        </div>
      )}

      <nav className="mobile-nav">
        <button
          className={page === "chats" ? "active" : ""}
          onClick={() => navigate("chats")}
        >
          <MessageCircle />
          <span>Chats</span>
        </button>
        <button
          className={page === "contacts" ? "active" : ""}
          onClick={() => navigate("contacts")}
        >
          <Users />
          <span>Contacts</span>
        </button>
        <button
          className={page === "presets" ? "active" : ""}
          onClick={() => navigate("presets")}
        >
          <SlidersHorizontal />
          <span>Presets</span>
        </button>
        <button
          className={page === "settings" ? "active" : ""}
          onClick={() => navigate("settings")}
        >
          <Settings />
          <span>Settings</span>
        </button>
      </nav>
    </main>
  );
}
