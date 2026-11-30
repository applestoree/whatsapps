import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../lib/supabase/client";
import { whatsappApi } from "../services/whatsapp";
import type { Contact, Message } from "../types/database";

const CONTACT_PAGE_SIZE = 100;
const CONVERSATION_PAGE_SIZE = 50;

type ConversationMode = "refresh" | "reset" | "append";

function mergeMessages(current: Message[], incoming: Message[]): Message[] {
  const byId = new Map<string, Message>();
  for (const message of current) byId.set(message.id, message);
  for (const message of incoming) byId.set(message.id, message);

  return [...byId.values()].sort(
    (a, b) =>
      Date.parse(a.message_timestamp ?? a.created_at) -
      Date.parse(b.message_timestamp ?? b.created_at),
  );
}

export function useInbox(selectedContactId: string | null) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<Message[]>([]);
  const conversationOffset = useRef(0);
  const conversationLoadingRef = useRef(false);
  const [hasMoreConversation, setHasMoreConversation] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConversation = useCallback(
    async (contactId: string, mode: ConversationMode = "reset") => {
      if (mode === "append" && conversationLoadingRef.current) return;

      const offset = mode === "append" ? conversationOffset.current : 0;
      conversationLoadingRef.current = true;
      setConversationLoading(true);

      try {
        const result = await whatsappApi.messages(
          contactId,
          CONVERSATION_PAGE_SIZE,
          offset,
        );
        const chronological = [...(result.data ?? [])].reverse();

        if (mode === "append") {
          setConversation((current) => mergeMessages(chronological, current));
          conversationOffset.current = offset + chronological.length;
        } else if (mode === "reset") {
          setConversation(chronological);
          conversationOffset.current = chronological.length;
        } else {
          setConversation((current) => mergeMessages(current, chronological));
          conversationOffset.current = Math.max(
            conversationOffset.current,
            chronological.length,
          );
        }

        setHasMoreConversation(
          (result.data?.length ?? 0) === CONVERSATION_PAGE_SIZE,
        );
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Gagal memuat riwayat percakapan.",
        );
      } finally {
        conversationLoadingRef.current = false;
        setConversationLoading(false);
      }
    },
    [],
  );

  const refresh = useCallback(async () => {
    try {
      setError(null);

      const allContacts: Contact[] = [];
      let offset = 0;

      while (true) {
        const page = await whatsappApi.contacts(CONTACT_PAGE_SIZE, offset);
        const rows = page.data ?? [];
        allContacts.push(...rows);
        offset += rows.length;
        if (rows.length < CONTACT_PAGE_SIZE) break;
      }

      const latestMessages = await whatsappApi.messages(
        undefined,
        CONTACT_PAGE_SIZE,
        0,
      );

      setContacts(allContacts);
      setMessages(latestMessages.data ?? []);

      if (selectedContactId) {
        await loadConversation(selectedContactId, "refresh");
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Gagal memuat inbox.",
      );
    } finally {
      setLoading(false);
    }
  }, [loadConversation, selectedContactId]);

  useEffect(() => {
    setConversation([]);
    conversationOffset.current = 0;
    setHasMoreConversation(false);
  }, [selectedContactId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    const channel = client
      .channel("whatsapps-inbox")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "whatsapp_contact" },
        () => void refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "whatsapp_messages" },
        () => void refresh(),
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "whatsapp_message_status_events",
        },
        () => void refresh(),
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }, [refresh]);

  const loadOlder = useCallback(() => {
    if (
      selectedContactId &&
      hasMoreConversation &&
      !conversationLoadingRef.current
    ) {
      void loadConversation(selectedContactId, "append");
    }
  }, [hasMoreConversation, loadConversation, selectedContactId]);

  const lastMessageByContact = useMemo(() => {
    const latest = new Map<string, Message>();
    for (const message of messages) {
      if (!message.contact_id) continue;
      const previous = latest.get(message.contact_id);
      const currentTime = Date.parse(
        message.message_timestamp ?? message.created_at,
      );
      const previousTime = previous
        ? Date.parse(previous.message_timestamp ?? previous.created_at)
        : Number.NEGATIVE_INFINITY;

      if (!previous || currentTime > previousTime) {
        latest.set(message.contact_id, message);
      }
    }
    return latest;
  }, [messages]);

  return {
    contacts,
    messages,
    conversation,
    conversationLoading,
    hasMoreConversation,
    loadOlder,
    loading,
    error,
    refresh,
    lastMessageByContact,
  };
}
