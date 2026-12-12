"use client";

import { useRouter } from "next/navigation";
import Script from "next/script";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GOOGLE_CLIENT_ID } from "@/lib/supabase/config";
import { RedirectGoogleButton } from "./RedirectGoogleButton";

interface GoogleIdentity {
  initialize(options: { client_id: string; nonce: string; callback: (response: { credential: string }) => void }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

const hex = (bytes: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");

/**
 * Google's own button, run on this domain, so the consent screen names the site
 * and not the Supabase project. Supabase then verifies the returned ID token.
 */
export function GoogleButton() {
  const router = useRouter();
  const slot = useRef<HTMLDivElement>(null);
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function render() {
    const google = window.google;
    const parent = slot.current;
    if (!google || !parent) return setBlocked(true);

    // Google signs the hash into the token; Supabase hashes the raw value and
    // compares, so a token cannot be replayed for another attempt.
    const nonce = hex(crypto.getRandomValues(new Uint8Array(32)));
    const hashed = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce)));

    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      nonce: hashed,
      callback: async ({ credential }) => {
        setBusy(true);
        setError("");
        const { error } = await createClient().auth.signInWithIdToken({ provider: "google", token: credential, nonce });
        if (error) {
          setError(error.message);
          setBusy(false);
          return;
        }
        router.replace("/app");
        router.refresh();
      },
    });
    google.accounts.id.renderButton(parent, {
      theme: "outline",
      size: "large",
      shape: "pill",
      text: "continue_with",
      width: Math.min(parent.clientWidth, 400),
    });
  }

  // If Google's script is blocked, fall back to the redirect flow.
  if (blocked) return <RedirectGoogleButton />;

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" onReady={() => void render()} onError={() => setBlocked(true)} />
      <div ref={slot} className="gsi-slot" />
      {busy && <p role="status">Signing you in…</p>}
      {error && <p role="alert" className="error">{error}</p>}
    </>
  );
}
