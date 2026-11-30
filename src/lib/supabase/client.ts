import { createClient } from "@supabase/supabase-js";

export const supabaseUrl = "https://kvqukqlyzhokwmkyntad.supabase.co";
export const supabasePublishedKey = "sb_publishable_814_KiLbAIS9at8ni-fnlg_SdSlrdfd";

export const isSupabaseConfigured = true;
export const supabasePublicKey = supabasePublishedKey;

export const supabase = createClient(supabaseUrl, supabasePublishedKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 5,
    },
  },
});

export const messagesFunctionUrl =
  supabaseUrl + "/functions/v1/whatsapp-messages";
