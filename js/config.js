import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
export const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Secondary client without session persistence so Admin can create Staff IDs without losing session
export const staffAuthClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

export const ADMIN_DIRECT_PASSWORD = "1234";

export const ROLE_ROUTES = {
  manager: "./manager.html",
  customer: "./customer.html",
  kitchen: "./kitchen.html",
  delivery: "./delivery.html"
};
