import {useCallback,useEffect,useMemo,useState} from "react";
import {supabase} from "../lib/supabase/client";
import {whatsappApi} from "../services/whatsapp";
import type {Contact,Message} from "../types/database";
export function useInbox(){
 const [contacts,setContacts]=useState<Contact[]>([]);const [messages,setMessages]=useState<Message[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState<string|null>(null);
 const refresh=useCallback(async()=>{try{setError(null);const [c,m]=await Promise.all([whatsappApi.contacts(),whatsappApi.messages()]);setContacts(c.data??[]);setMessages(m.data??[]);}catch(e){setError(e instanceof Error?e.message:"Gagal memuat inbox.");}finally{setLoading(false);}},[]);
 useEffect(()=>{void refresh()},[refresh]);
 useEffect(()=>{const client=supabase;if(!client)return;const channel=client.channel("whatsapps-inbox").on("postgres_changes",{event:"*",schema:"public",table:"whatsapp_contact"},()=>void refresh()).on("postgres_changes",{event:"*",schema:"public",table:"whatsapp_messages"},()=>void refresh()).on("postgres_changes",{event:"*",schema:"public",table:"whatsapp_message_status_events"},()=>void refresh()).subscribe();return()=>{void client.removeChannel(channel)}},[refresh]);
 const lastMessageByContact=useMemo(()=>{const map=new Map<string,Message>();for(const m of messages){if(m.contact_id&&(!map.has(m.contact_id)||Date.parse(m.message_timestamp??m.created_at)>Date.parse(map.get(m.contact_id)!.message_timestamp??map.get(m.contact_id)!.created_at)))map.set(m.contact_id,m)}return map},[messages]);
 return {contacts,messages,loading,error,refresh,lastMessageByContact};
}
