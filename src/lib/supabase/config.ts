// The project URL and publishable key are public by design: they ship to every
// browser. Data is protected by row level security, not by hiding these.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://fswppsmlhmgjjwlglbsv.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  "sb_publishable_bWC-w9QEd27KwI0TSBjxMg_7DAqv1ZF";

// Also public: the OAuth client ID that Supabase's Google provider trusts.
export const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "44701188663-v4i0li4dl8i6ls70hlfsntaruki1o0gp.apps.googleusercontent.com";
