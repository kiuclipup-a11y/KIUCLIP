import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut().catch(() => {});

  const res = NextResponse.redirect(new URL("/", request.url));
  request.cookies.getAll().forEach((cookie) => {
    if (cookie.name.startsWith("sb-") && cookie.name.includes("auth-token")) {
      res.cookies.delete(cookie.name);
    }
  });

  return res;
}
