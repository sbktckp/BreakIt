import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GoogleButton } from "@/components/GoogleButton";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in | BreakIt" };

export default async function Login({ searchParams }: PageProps<"/login">) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) redirect("/app");
  const failed = (await searchParams).error !== undefined;

  return (
    <div className="signin">
      <div aria-hidden className="blob blob-sky" />
      <div aria-hidden className="blob blob-orange" />
      <div aria-hidden className="blob blob-stone" />
      <header className="signin-top">
        <Link href="/" className="brand">
          <Image src="/brand/breakit-symbol.svg" alt="" width={32} height={32} unoptimized />
          BreakIt
        </Link>
        <Link href="/" className="back">
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </header>
      <main className="signin-main">
        <div className="signin-box">
          <h1>
            Welcome<span className="dot">.</span>
          </h1>
          <p>Sign in with Google to start breaking your tests.</p>
          {failed && <p role="alert" className="error">Sign-in did not complete. Please try again.</p>}
          <GoogleButton />
          <p className="fine">
            Need help? <a href="mailto:hello@examlytics.in">hello@examlytics.in</a>
          </p>
        </div>
      </main>
    </div>
  );
}
