"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function RedirectGoogleButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn() {
    setBusy(true);
    setError("");
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/app` },
    });
    if (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="button google" onClick={signIn} disabled={busy}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.700 1.2 9.200 3.6l6.9-6.9C35.9 2.400 30.500 0 24 0 14.600 0 6.500 5.4 2.600 13.200l8 6.200C12.500 13.700 17.800 9.500 24 9.500z" />
          <path fill="#4285F4" d="M46.100 24.500c0-1.600-.1-3.100-.4-4.500H24v9h12.400c-.5 2.9-2.2 5.300-4.6 6.9l7.200 5.600c4.3-4 7.1-9.900 7.100-17z" />
          <path fill="#FBBC05" d="M10.500 28.600c-.5-1.400-.8-3-.8-4.600s.3-3.200.8-4.600l-8-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.600 10.800l7.9-6.200z" />
          <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.200-5.6c-2 1.400-4.7 2.3-8.7 2.300-6.200 0-11.500-4.200-13.400-9.9l-8 6.200C6.5 42.6 14.6 48 24 48z" />
        </svg>
        {busy ? "Opening Google…" : "Continue with Google"}
      </button>
      {error && <p role="alert" className="error">{error}</p>}
    </>
  );
}
