/** Only same-site paths are allowed, to prevent open redirects. */
export function safePath(next: string | null, fallback = "/app"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}
