"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Turns a report's public link on or off. */
export function useShare(id: string, initial: boolean) {
  const [shared, setShared] = useState(initial);
  const [message, setMessage] = useState("");

  async function copy() {
    const url = `${window.location.origin}/r/${id}`;
    const copied = await navigator.clipboard.writeText(url).then(
      () => true,
      () => false,
    );
    setMessage(copied ? "Link copied." : url);
  }

  async function update(next: boolean) {
    const { error } = await createClient().from("runs").update({ shared: next }).eq("id", id);
    if (error) return setMessage(next ? "Could not create the link." : "Could not turn the link off.");
    setShared(next);
    if (!next) return setMessage("Link turned off.");
    await copy();
  }

  return { shared, message, update, copy };
}
