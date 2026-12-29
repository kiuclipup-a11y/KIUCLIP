import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

function mapCreateError(message: string): { error: string; status: number } {
  const m = message.toLowerCase();
  if (
    m.includes("already") ||
    m.includes("registered") ||
    m.includes("exists") ||
    m.includes("duplicate")
  ) {
    return {
      error: "Ese email ya tiene una cuenta. Inicia sesión.",
      status: 409,
    };
  }
  if (m.includes("rate")) {
    return {
      error: "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
      status: 429,
    };
  }
  return { error: message, status: 400 };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Petición inválida" }, { status: 400 });
  }

  const { email, password, plan, billing } = (body ?? {}) as {
    email?: string;
    password?: string;
    plan?: string;
    billing?: string;
  };

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Email inválido" }, { status: 400 });
  }
  if (!password || password.length < 6) {
    return NextResponse.json(
      { error: "La contraseña debe tener al menos 6 caracteres" },
      { status: 400 }
    );
  }

  if (plan !== "kiu" && plan !== "kiu_pro") {
    return NextResponse.json({ error: "Plan inválido" }, { status: 400 });
  }
  if (billing !== "monthly" && billing !== "annual") {
    return NextResponse.json(
      { error: "Facturación inválida" },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      plan,
      billing,
      status: "trial",
      trial_start: new Date().toISOString(),
    },
  });

  if (error) {
    const mapped = mapCreateError(error.message);
    return NextResponse.json(
      { error: mapped.error },
      { status: mapped.status }
    );
  }

  const userId = data.user?.id;
  if (userId) {
    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const { data: account } = await admin
      .from("accounts")
      .select("id")
      .eq("owner_user_id", userId)
      .maybeSingle();

    await admin
      .from("profiles")
      .upsert(
        { user_id: userId, display_name: "", email },
        { onConflict: "user_id" }
      );

    const { error: membershipError } = await admin.from("memberships").upsert(
      {
        user_id: userId,
        account_id: account?.id ?? null,
        plan,
        billing,
        status: "trial",
        trial_start: now.toISOString(),
        trial_ends_at: trialEndsAt.toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (membershipError) {
      return NextResponse.json(
        {
          error:
            "La cuenta se creó pero no se pudo completar el registro. Intenta iniciar sesión o contacta soporte.",
        },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ ok: true, id: data.user?.id ?? null });
}
