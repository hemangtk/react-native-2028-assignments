import { createClient } from '@supabase/supabase-js';

// Values come from the .env file (see .env.example). Variables that start with
// EXPO_PUBLIC_ are copied into the app bundle, so ONLY the publishable key goes here —
// never the secret / service-role key or the database password.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// A readable message instead of a crash when .env is missing or incomplete.
// Screens show this text in their error state.
export const supabaseConfigError =
  url && key
    ? ''
    : 'Supabase is not configured. Copy .env.example to .env, add EXPO_PUBLIC_SUPABASE_URL and ' +
      'EXPO_PUBLIC_SUPABASE_KEY, then restart Expo with "npx expo start -c".';

// null when not configured, so screens can check it before querying.
export const supabase =
  url && key
    ? createClient(url, key, {
        // We do not use login yet, so there is no session to save or refresh.
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;
