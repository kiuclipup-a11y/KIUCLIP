import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const LOGO_URL_TTL_SECONDS = 60 * 60;

function isPng(buffer: Uint8Array): boolean {
  return (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  );
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Falta el archivo del logo" }, { status: 400 });
  }
  if (file.size > MAX_LOGO_BYTES) {
    return NextResponse.json(
      { error: "El logo supera los 5 MB permitidos" },
      { status: 400 }
    );
  }
  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!isPng(buffer)) {
    return NextResponse.json(
      { error: "El logo debe ser una imagen PNG válida" },
      { status: 400 }
    );
  }

  const { data: existing } = await supabase
    .from("brand_logos")
    .select("slot")
    .eq("user_id", user.id);
  const used = new Set((existing ?? []).map((r) => Number(r.slot)));
  const slot = [0, 1, 2, 3].find((s) => !used.has(s));
  if (slot === undefined) {
    return NextResponse.json(
      { error: "Tu galería está completa (máximo 4 logos). Borra uno para subir otro." },
      { status: 409 }
    );
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("account_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const admin = createSupabaseAdminClient();
  const logoId = randomUUID();
  const storagePath = `${user.id}/${logoId}.png`;
  const { error: uploadError } = await admin.storage
    .from("branding")
    .upload(storagePath, buffer, { contentType: "image/png", upsert: false });
  if (uploadError) {
    return NextResponse.json({ error: "No se pudo subir el logo" }, { status: 500 });
  }

  const { data: logo, error: insertError } = await supabase
    .from("brand_logos")
    .insert({
      id: logoId,
      user_id: user.id,
      account_id: membership?.account_id ?? null,
      slot,
      storage_path: storagePath,
      file_name: file.name.slice(0, 120),
      content_type: "image/png",
      size_bytes: file.size,
    })
    .select("*")
    .single();
  if (insertError || !logo) {
    await admin.storage.from("branding").remove([storagePath]);
    return NextResponse.json({ error: "No se pudo guardar el logo" }, { status: 500 });
  }

  const signed = await admin.storage
    .from("branding")
    .createSignedUrl(storagePath, LOGO_URL_TTL_SECONDS);

  return NextResponse.json(
    {
      logo: {
        id: logo.id as string,
        slot: Number(logo.slot),
        fileName: (logo.file_name as string) ?? "",
        signedUrl: signed.data?.signedUrl ?? "",
      },
    },
    { status: 201 }
  );
}
