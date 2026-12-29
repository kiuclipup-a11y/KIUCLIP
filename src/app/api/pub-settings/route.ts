import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getEntitlementForUser } from "@/lib/account";

const DEFAULTS = {
  autoEnabled: false,
  niche: "",
  referenceChannels: [] as string[],
  autoHashtags: [] as string[],
  analyzed: false,
};

function mapSettings(row: Record<string, unknown> | null) {
  if (!row) return { ...DEFAULTS };
  return {
    autoEnabled: row.auto_enabled === true,
    niche: typeof row.niche === "string" ? row.niche : "",
    referenceChannels: Array.isArray(row.reference_channels)
      ? (row.reference_channels as string[])
      : [],
    autoHashtags: Array.isArray(row.auto_hashtags)
      ? (row.auto_hashtags as string[])
      : [],
    analyzed: row.analyzed === true,
  };
}

async function loadSettings(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("pub_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  return mapSettings(data as Record<string, unknown> | null);
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const entitlement = await getEntitlementForUser(user, supabase);
  const settings = await loadSettings(user.id);
  return NextResponse.json({ settings, plan: entitlement.plan });
}

export async function PUT(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const entitlement = await getEntitlementForUser(user, supabase);
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  const current = await loadSettings(user.id);
  const autoEnabled =
    typeof body.autoEnabled === "boolean" ? body.autoEnabled : current.autoEnabled;

  const niche =
    typeof body.niche === "string" ? body.niche.trim().slice(0, 120) : current.niche;
  const referenceChannels = Array.isArray(body.referenceChannels)
    ? body.referenceChannels
        .filter((c): c is string => typeof c === "string")
        .map((c) => c.trim().slice(0, 120))
        .filter(Boolean)
        .slice(0, 6)
    : current.referenceChannels;
  const autoHashtags = Array.isArray(body.autoHashtags)
    ? body.autoHashtags
        .filter((c): c is string => typeof c === "string")
        .map((c) => c.trim().slice(0, 60))
        .filter(Boolean)
        .slice(0, 10)
    : current.autoHashtags;
  const analyzed =
    typeof body.analyzed === "boolean" ? body.analyzed : current.analyzed;

  if (analyzed && (referenceChannels.length < 4 || referenceChannels.length > 6)) {
    return NextResponse.json(
      { error: "Ingresa entre 4 y 6 canales de referencia para analizar" },
      { status: 400 }
    );
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("account_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const { error } = await supabase.from("pub_settings").upsert(
    {
      user_id: user.id,
      account_id: membership?.account_id ?? null,
      auto_enabled: autoEnabled,
      niche,
      reference_channels: referenceChannels,
      auto_hashtags: autoHashtags,
      analyzed,
    },
    { onConflict: "user_id" }
  );
  if (error) {
    console.error("pub settings save failed:", error);
    return NextResponse.json(
      { error: "No se pudo guardar la configuración automática" },
      { status: 500 }
    );
  }

  const settings = await loadSettings(user.id);
  return NextResponse.json({ settings, plan: entitlement.plan });
}
