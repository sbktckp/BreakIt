import { NextResponse, type NextRequest } from "next/server";
import { safePath } from "@/lib/redirect";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safePath(searchParams.get("next")), origin));
  }
  return NextResponse.redirect(new URL("/login?error=1", origin));
}
