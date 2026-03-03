
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// We export a function to get the client or the client itself if it's safe
// In a Vite app, we usually want the client to be available globally
// But we must handle the case where the URL is missing to avoid crashing the whole app on load

if (!supabaseUrl) {
  console.error('VITE_SUPABASE_URL is missing. Please set it in your environment variables.');
}

if (!supabaseAnonKey) {
  console.error('VITE_SUPABASE_ANON_KEY is missing. Please set it in your environment variables.');
}

// Create a dummy client or a real one. 
// If URL is missing, we'll export a proxy or just handle it in the App context.
// However, many components might import 'supabase' directly.
// The error "supabaseUrl is required" comes from createClient.

export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : new Proxy({} as any, {
      get: () => {
        throw new Error('Supabase client used before initialization. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
      }
    });
