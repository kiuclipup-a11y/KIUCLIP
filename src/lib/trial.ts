import { supabase } from "./supabase";
import { entitlementFromUser } from "./account";

export async function isTrialExpired(): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return true;
  return !entitlementFromUser(user).entitled;
}
