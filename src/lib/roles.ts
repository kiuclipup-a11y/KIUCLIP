import { supabase } from "./supabase";

export type Role = "superadmin" | "studio" | "pro" | "creator";

export async function getUserRole(): Promise<Role | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const role = user.user_metadata?.role;
  return typeof role === "string" ? (role as Role) : null;
}
