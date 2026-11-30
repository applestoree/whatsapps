import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL as string|undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;
export const isSupabaseConfigured = Boolean(url && key);
export const supabasePublicKey = key ?? "";
export const supabase = isSupabaseConfigured ? createClient(url!,key!,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},realtime:{params:{eventsPerSecond:5}}}) : null;
export const messagesFunctionUrl = import.meta.env.VITE_WHATSAPP_MESSAGES_FUNCTION_URL || (url ? url+"/functions/v1/whatsapp-messages" : "");