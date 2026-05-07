import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  console.log("[DEBUG CALLBACK] request.url:", request.url);
  console.log("[DEBUG CALLBACK] origin:", origin);
  console.log("[DEBUG CALLBACK] code:", code);
  console.log("[DEBUG CALLBACK] next:", next);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    console.log("[DEBUG CALLBACK] exchangeCodeForSession error:", error);
    if (!error) {
      const redirectUrl = `${origin}${next}`;
      console.log("[DEBUG CALLBACK] redirecting to:", redirectUrl);
      return NextResponse.redirect(redirectUrl);
    }
  }

  const fallbackUrl = `${origin}/`;
  console.log("[DEBUG CALLBACK] fallback redirect to:", fallbackUrl);
  return NextResponse.redirect(fallbackUrl);
}
