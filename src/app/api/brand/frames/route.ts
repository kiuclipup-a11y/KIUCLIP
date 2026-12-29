import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

const MAX_FRAME_BYTES = 10 * 1024 * 1024;
const FRAME_URL_TTL_SECONDS = 60 * 60;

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

async function listFrames(userId: string) {
  const admin = createSupabaseAdminClient();
  const { data: rows } = await admin
    .from("brand_frames")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  const frames = await Promise.all(
    (rows ?? []).map(async (frame) => {
      const signed = await admin.storage
        .from("branding")
        .createSignedUrl(String(frame.storage_path), FRAME_URL_TTL_SECONDS);
      return {
        id: String(frame.id),
        name: (frame.file_name as string) || "Marco",
        signedUrl: signed.data?.signedUrl ?? "",
        type: "custom",
      };
    })
  );
  return frames;
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const frames = await listFrames(user.id);
  return NextResponse.json({ frames });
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
    return NextResponse.json({ error: "Falta el archivo del marco" }, { status: 400 });
  }
  if (file.size > MAX_FRAME_BYTES) {
    return NextResponse.json(
      { error: "El marco supera los 10 MB permitidos" },
      { status: 400 }
    );
  }
  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!isPng(buffer)) {
    return NextResponse.json(
      { error: "El marco debe ser una imagen PNG válida" },
      { status: 400 }
    );
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("account_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const admin = createSupabaseAdminClient();
  const frameId = randomUUID();
  const storagePath = `${user.id}/${frameId}.png`;
  const { error: uploadError } = await admin.storage
    .from("branding")
    .upload(storagePath, buffer, { contentType: "image/png", upsert: false });
  if (uploadError) {
    return NextResponse.json({ error: "No se pudo subir el marco" }, { status: 500 });
  }

  const { data: frame, error: insertError } = await admin
    .from("brand_frames")
    .insert({
      id: frameId,
      user_id: user.id,
      account_id: membership?.account_id ?? null,
      storage_path: storagePath,
      file_name: file.name.slice(0, 120),
      content_type: "image/png",
      size_bytes: file.size,
    })
    .select("*")
    .single();
  if (insertError || !frame) {
    await admin.storage.from("branding").remove([storagePath]);
    return NextResponse.json({ error: "No se pudo guardar el marco" }, { status: 500 });
  }

  const signed = await admin.storage
    .from("branding")
    .createSignedUrl(storagePath, FRAME_URL_TTL_SECONDS);

  return NextResponse.json(
    {
      frame: {
        id: String(frame.id),
        name: (frame.file_name as string) || "Marco",
        signedUrl: signed.data?.signedUrl ?? "",
        type: "custom",
      },
    },
    { status: 201 }
  );
}